import Anthropic from '@anthropic-ai/sdk';
import type { AIConfig } from '../../../shared/types';
import { DEFAULT_AI_CONFIG } from '../../../shared/constants';
import { getDb } from '../../database/db';

interface StreamCallbacks {
  onToken: (token: string) => void;
  onDone: (fullResponse: string) => void;
  onError: (error: Error) => void;
}

export class AIService {
  private client: Anthropic | null = null;
  private config: AIConfig;

  constructor(config?: Partial<AIConfig>) {
    this.config = { ...DEFAULT_AI_CONFIG, ...config };
  }

  updateConfig(config: Partial<AIConfig>): void {
    this.config = { ...this.config, ...config };
    this.client = null;
  }

  private getClient(): Anthropic {
    if (!this.client) {
      if (!this.config.apiKey) {
        throw new Error('AI API Key 未配置。请在设置中配置 API Key。');
      }
      this.client = new Anthropic({
        apiKey: this.config.apiKey,
        ...(this.config.baseUrl ? { baseURL: this.config.baseUrl } : {}),
      });
    }
    return this.client;
  }

  async chat(
    messages: Array<{ role: 'user' | 'assistant'; content: string }>,
    systemPrompt: string,
  ): Promise<string> {
    const client = this.getClient();
    const response = await client.messages.create({
      model: this.config.model,
      max_tokens: this.config.maxTokens,
      system: systemPrompt,
      messages,
    });

    const block = response.content[0];
    if (block.type === 'text') {
      return block.text;
    }
    return '';
  }

  async streamChat(
    messages: Array<{ role: 'user' | 'assistant'; content: string }>,
    systemPrompt: string,
    callbacks: StreamCallbacks,
  ): Promise<void> {
    const client = this.getClient();

    try {
      const stream = client.messages.stream({
        model: this.config.model,
        max_tokens: this.config.maxTokens,
        system: systemPrompt,
        messages,
      });

      let fullResponse = '';

      stream.on('text', (text) => {
        fullResponse += text;
        callbacks.onToken(text);
      });

      stream.on('end', () => {
        callbacks.onDone(fullResponse);
      });

      stream.on('error', (error) => {
        callbacks.onError(error instanceof Error ? error : new Error(String(error)));
      });

      await stream.finalMessage();
    } catch (error) {
      callbacks.onError(error instanceof Error ? error : new Error(String(error)));
    }
  }

  async generateSummary(
    activities: string,
    systemPrompt: string,
  ): Promise<string> {
    return this.chat(
      [{ role: 'user', content: activities }],
      systemPrompt,
    );
  }

  async categorize(
    activities: string,
    systemPrompt: string,
  ): Promise<Array<{ id: string; category: string }>> {
    const response = await this.chat(
      [{ role: 'user', content: activities }],
      systemPrompt,
    );

    try {
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch {
      // If parsing fails, return empty array
    }
    return [];
  }

  isConfigured(): boolean {
    return Boolean(this.config.apiKey);
  }

  getConfig(): AIConfig {
    return { ...this.config };
  }
}

let aiServiceInstance: AIService | null = null;

export function getAIService(): AIService {
  if (!aiServiceInstance) {
    const db = getDb();
    const row = db
      .prepare("SELECT value FROM settings WHERE key = 'ai_config'")
      .get() as { value: string } | undefined;

    let config: Partial<AIConfig> = {};
    if (row) {
      try {
        config = JSON.parse(row.value);
      } catch {
        // Use defaults
      }
    }
    aiServiceInstance = new AIService(config);
  }
  return aiServiceInstance;
}
