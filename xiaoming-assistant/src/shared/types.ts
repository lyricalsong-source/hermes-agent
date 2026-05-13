export interface ChatMessage {
  id: string;
  sessionId: string;
  role: 'system' | 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messageCount?: number;
}

export interface SearchResult {
  title: string;
  filePath: string;
  fileType: string;
  snippet: string;
  modifiedAt: number;
  score: number;
}

export interface ActivityRecord {
  id: string;
  timestamp: number;
  type:
    | 'file_open'
    | 'file_edit'
    | 'file_create'
    | 'feishu_message'
    | 'feishu_doc_edit'
    | 'screen_activity'
    | 'chat_conversation';
  title: string;
  detail: string;
  category?: string;
  visible: boolean;
  date: string;
}

export interface SummaryItem {
  id: string;
  content: string;
  category: string;
  visible: boolean;
  source: string;
}

export interface DailySummary {
  id: string;
  date: string;
  type: 'daily' | 'weekly' | 'monthly' | 'custom';
  content: string;
  items: SummaryItem[];
  createdAt: number;
  exported: boolean;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  role: string;
  startDate: string;
  dueDate: string;
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
  quadrant: 1 | 2 | 3 | 4;
  source: 'feishu' | 'manual' | 'cdt';
  cdtPhase?: string;
  deliverable?: string;
  createdAt: number;
  updatedAt: number;
}

export interface Project {
  id: string;
  name: string;
  feishuProjectId?: string;
  cdtPhase?: string;
  createdAt: number;
}

export interface Memory {
  id: string;
  content: string;
  type: 'fact' | 'preference' | 'skill' | 'context';
  importance: number;
  createdAt: number;
  lastAccessed: number;
  accessCount: number;
}

export interface Skill {
  id: string;
  name: string;
  description: string;
  triggerPattern: string;
  procedure: string;
  learnedFrom: string;
  version: number;
  successRate: number;
  createdAt: number;
  updatedAt: number;
}

export interface AIConfig {
  provider: 'anthropic' | 'openai' | 'openrouter';
  model: string;
  apiKey: string;
  baseUrl?: string;
  maxTokens: number;
  temperature: number;
}

export interface FeishuConfig {
  appId: string;
  appSecret: string;
  userAccessToken?: string;
}

export interface AppSettings {
  ai: AIConfig;
  feishu: FeishuConfig;
  floatingBall: {
    size: number;
    opacity: number;
    position: { x: number; y: number };
    edgeSnap: boolean;
    autoStart: boolean;
  };
  monitor: {
    enabled: boolean;
    watchDirs: string[];
    screenCaptureInterval: number;
    archiveTime: string;
  };
  general: {
    language: 'zh-CN' | 'en-US';
    theme: 'light' | 'dark';
  };
}

export interface DateRange {
  start: string;
  end: string;
}
