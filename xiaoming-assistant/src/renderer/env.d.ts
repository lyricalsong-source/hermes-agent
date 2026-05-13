/// <reference types="vite/client" />

interface XiaomingAPI {
  chat: {
    send: (sessionId: string, message: string) => Promise<{ success: boolean; response?: string; error?: string }>;
    stop: (sessionId: string) => Promise<{ success: boolean }>;
    getHistory: (sessionId: string) => Promise<Array<{
      id: string; sessionId: string; role: string; content: string; timestamp: number;
    }>>;
    search: (query: string) => Promise<Array<{
      id: string; sessionId: string; role: string; content: string; timestamp: number;
    }>>;
    newSession: (title?: string) => Promise<{
      id: string; title: string; createdAt: number; updatedAt: number;
    }>;
    listSessions: () => Promise<Array<{
      id: string; title: string; createdAt: number; updatedAt: number; messageCount?: number;
    }>>;
    deleteSession: (sessionId: string) => Promise<{ success: boolean }>;
    onStream: (callback: (data: { sessionId: string; token: string }) => void) => () => void;
  };

  summary: {
    generate: (type: string, dateRange?: { start: string; end: string }) => Promise<{ success: boolean; data?: unknown; error?: string }>;
    get: (date: string, type?: string) => Promise<unknown>;
    list: (type?: string) => Promise<Array<{ id: string; date: string; type: string; createdAt: number }>>;
    toggleVisible: (itemId: string, visible: boolean) => Promise<{ success: boolean }>;
    export: (summaryId: string, format: string) => Promise<{ success: boolean; content?: string; error?: string }>;
    getActivities: (date: string) => Promise<Array<unknown>>;
  };

  schedule: {
    sync: (projectId: string) => Promise<{ success: boolean; message?: string }>;
    getTasks: (date: string) => Promise<Array<unknown>>;
    getQuadrant: (date: string) => Promise<Record<number, Array<unknown>>>;
    addTask: (task: Record<string, unknown>) => Promise<unknown>;
    updateTask: (taskId: string, updates: Record<string, unknown>) => Promise<{ success: boolean; data?: unknown; error?: string }>;
    deleteTask: (taskId: string) => Promise<{ success: boolean }>;
    listProjects: () => Promise<Array<unknown>>;
    addProject: (name: string, feishuProjectId?: string) => Promise<unknown>;
  };

  settings: {
    get: (key: string) => Promise<unknown>;
    set: (key: string, value: unknown) => Promise<{ success: boolean }>;
    getAll: () => Promise<Record<string, unknown>>;
  };

  window: {
    togglePanel: () => void;
    minimize: () => void;
    move: (x: number, y: number) => void;
    snap: () => void;
    openPage: (page: string) => void;
  };

  onNavigate: (callback: (page: string) => void) => () => void;
}

declare global {
  interface Window {
    xiaoming: XiaomingAPI;
  }
}
