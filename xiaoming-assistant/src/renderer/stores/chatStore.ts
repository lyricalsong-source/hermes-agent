import { create } from 'zustand';

interface ChatMessage {
  id: string;
  sessionId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

interface ChatSession {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messageCount?: number;
}

interface ChatStore {
  sessions: ChatSession[];
  currentSessionId: string | null;
  messages: ChatMessage[];
  isLoading: boolean;
  streamingContent: string;

  loadSessions: () => Promise<void>;
  createSession: (title?: string) => Promise<ChatSession>;
  selectSession: (sessionId: string) => Promise<void>;
  deleteSession: (sessionId: string) => Promise<void>;
  sendMessage: (content: string) => Promise<void>;
  stopGeneration: () => void;
  setStreamingContent: (content: string) => void;
  appendStreamingContent: (token: string) => void;
}

export const useChatStore = create<ChatStore>((set, get) => ({
  sessions: [],
  currentSessionId: null,
  messages: [],
  isLoading: false,
  streamingContent: '',

  loadSessions: async () => {
    const sessions = await window.xiaoming.chat.listSessions();
    set({ sessions });
  },

  createSession: async (title?: string) => {
    const session = await window.xiaoming.chat.newSession(title);
    set((state) => ({
      sessions: [session, ...state.sessions],
      currentSessionId: session.id,
      messages: [],
    }));
    return session;
  },

  selectSession: async (sessionId: string) => {
    const messages = await window.xiaoming.chat.getHistory(sessionId);
    set({ currentSessionId: sessionId, messages });
  },

  deleteSession: async (sessionId: string) => {
    await window.xiaoming.chat.deleteSession(sessionId);
    const state = get();
    const remaining = state.sessions.filter((s) => s.id !== sessionId);
    set({
      sessions: remaining,
      currentSessionId:
        state.currentSessionId === sessionId
          ? remaining[0]?.id || null
          : state.currentSessionId,
      messages:
        state.currentSessionId === sessionId ? [] : state.messages,
    });
  },

  sendMessage: async (content: string) => {
    const state = get();
    let sessionId = state.currentSessionId;

    if (!sessionId) {
      const session = await get().createSession();
      sessionId = session.id;
    }

    const userMessage: ChatMessage = {
      id: `temp-${Date.now()}`,
      sessionId,
      role: 'user',
      content,
      timestamp: Date.now(),
    };

    set((state) => ({
      messages: [...state.messages, userMessage],
      isLoading: true,
      streamingContent: '',
    }));

    const result = await window.xiaoming.chat.send(sessionId, content);

    if (result.success && result.response) {
      const assistantMessage: ChatMessage = {
        id: `resp-${Date.now()}`,
        sessionId,
        role: 'assistant',
        content: result.response,
        timestamp: Date.now(),
      };

      set((state) => ({
        messages: [...state.messages, assistantMessage],
        isLoading: false,
        streamingContent: '',
      }));
    } else {
      set({ isLoading: false, streamingContent: '' });
    }
  },

  stopGeneration: () => {
    const sessionId = get().currentSessionId;
    if (sessionId) {
      window.xiaoming.chat.stop(sessionId);
    }
    set({ isLoading: false });
  },

  setStreamingContent: (content: string) => set({ streamingContent: content }),

  appendStreamingContent: (token: string) =>
    set((state) => ({ streamingContent: state.streamingContent + token })),
}));
