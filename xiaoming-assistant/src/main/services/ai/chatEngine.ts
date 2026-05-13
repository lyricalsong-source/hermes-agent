import { v4 as uuidv4 } from 'uuid';
import { getDb } from '../../database/db';
import { getAIService } from './aiService';
import { CHAT_SYSTEM_PROMPT } from './prompts';
import type { ChatMessage, ChatSession } from '../../../shared/types';

export class ChatEngine {
  private abortControllers: Map<string, AbortController> = new Map();

  createSession(title?: string): ChatSession {
    const db = getDb();
    const now = Date.now();
    const session: ChatSession = {
      id: uuidv4(),
      title: title || '新对话',
      createdAt: now,
      updatedAt: now,
    };

    db.prepare(
      'INSERT INTO chat_sessions (id, title, created_at, updated_at) VALUES (?, ?, ?, ?)',
    ).run(session.id, session.title, session.createdAt, session.updatedAt);

    return session;
  }

  listSessions(): ChatSession[] {
    const db = getDb();
    const rows = db
      .prepare(
        `SELECT s.*, COUNT(m.id) as message_count 
         FROM chat_sessions s 
         LEFT JOIN chat_messages m ON m.session_id = s.id 
         GROUP BY s.id 
         ORDER BY s.updated_at DESC`,
      )
      .all() as Array<{
      id: string;
      title: string;
      created_at: number;
      updated_at: number;
      message_count: number;
    }>;

    return rows.map((row) => ({
      id: row.id,
      title: row.title,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      messageCount: row.message_count,
    }));
  }

  deleteSession(sessionId: string): void {
    const db = getDb();
    db.prepare('DELETE FROM chat_messages WHERE session_id = ?').run(sessionId);
    db.prepare('DELETE FROM chat_sessions WHERE id = ?').run(sessionId);
  }

  getHistory(sessionId: string): ChatMessage[] {
    const db = getDb();
    const rows = db
      .prepare(
        'SELECT * FROM chat_messages WHERE session_id = ? ORDER BY timestamp ASC',
      )
      .all(sessionId) as Array<{
      id: string;
      session_id: string;
      role: 'system' | 'user' | 'assistant';
      content: string;
      timestamp: number;
    }>;

    return rows.map((row) => ({
      id: row.id,
      sessionId: row.session_id,
      role: row.role,
      content: row.content,
      timestamp: row.timestamp,
    }));
  }

  private saveMessage(
    sessionId: string,
    role: 'user' | 'assistant',
    content: string,
  ): ChatMessage {
    const db = getDb();
    const message: ChatMessage = {
      id: uuidv4(),
      sessionId,
      role,
      content,
      timestamp: Date.now(),
    };

    db.prepare(
      'INSERT INTO chat_messages (id, session_id, role, content, timestamp) VALUES (?, ?, ?, ?, ?)',
    ).run(message.id, message.sessionId, message.role, message.content, message.timestamp);

    db.prepare('UPDATE chat_sessions SET updated_at = ? WHERE id = ?').run(
      message.timestamp,
      sessionId,
    );

    return message;
  }

  async sendMessage(
    sessionId: string,
    userMessage: string,
    onToken: (token: string) => void,
  ): Promise<string> {
    this.saveMessage(sessionId, 'user', userMessage);

    const history = this.getHistory(sessionId);
    const messages = history
      .filter((m) => m.role !== 'system')
      .map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      }));

    const aiService = getAIService();
    let fullResponse = '';

    await new Promise<void>((resolve, reject) => {
      aiService.streamChat(messages, CHAT_SYSTEM_PROMPT, {
        onToken: (token) => {
          fullResponse += token;
          onToken(token);
        },
        onDone: () => resolve(),
        onError: (error) => reject(error),
      });
    });

    this.saveMessage(sessionId, 'assistant', fullResponse);

    // Auto-update session title from first message
    if (history.length <= 1) {
      this.updateSessionTitle(sessionId, userMessage);
    }

    return fullResponse;
  }

  private updateSessionTitle(sessionId: string, firstMessage: string): void {
    const title =
      firstMessage.length > 30
        ? firstMessage.substring(0, 30) + '...'
        : firstMessage;
    const db = getDb();
    db.prepare('UPDATE chat_sessions SET title = ? WHERE id = ?').run(
      title,
      sessionId,
    );
  }

  stopGeneration(sessionId: string): void {
    const controller = this.abortControllers.get(sessionId);
    if (controller) {
      controller.abort();
      this.abortControllers.delete(sessionId);
    }
  }

  searchMessages(query: string): ChatMessage[] {
    const db = getDb();
    const rows = db
      .prepare(
        `SELECT * FROM chat_messages WHERE content LIKE ? ORDER BY timestamp DESC LIMIT 50`,
      )
      .all(`%${query}%`) as Array<{
      id: string;
      session_id: string;
      role: 'system' | 'user' | 'assistant';
      content: string;
      timestamp: number;
    }>;

    return rows.map((row) => ({
      id: row.id,
      sessionId: row.session_id,
      role: row.role,
      content: row.content,
      timestamp: row.timestamp,
    }));
  }
}

let chatEngineInstance: ChatEngine | null = null;

export function getChatEngine(): ChatEngine {
  if (!chatEngineInstance) {
    chatEngineInstance = new ChatEngine();
  }
  return chatEngineInstance;
}
