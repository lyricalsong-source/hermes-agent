import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS } from '../shared/ipcChannels';

contextBridge.exposeInMainWorld('xiaoming', {
  chat: {
    send: (sessionId: string, message: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.CHAT_SEND, sessionId, message),
    stop: (sessionId: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.CHAT_STOP, sessionId),
    getHistory: (sessionId: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.CHAT_HISTORY, sessionId),
    search: (query: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.CHAT_SEARCH, query),
    newSession: (title?: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.CHAT_NEW_SESSION, title),
    listSessions: () =>
      ipcRenderer.invoke(IPC_CHANNELS.CHAT_LIST_SESSIONS),
    deleteSession: (sessionId: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.CHAT_DELETE_SESSION, sessionId),
    onStream: (callback: (data: { sessionId: string; token: string }) => void) => {
      const handler = (_event: Electron.IpcRendererEvent, data: { sessionId: string; token: string }) => callback(data);
      ipcRenderer.on(IPC_CHANNELS.CHAT_STREAM, handler);
      return () => ipcRenderer.removeListener(IPC_CHANNELS.CHAT_STREAM, handler);
    },
  },

  summary: {
    generate: (type: string, dateRange?: { start: string; end: string }) =>
      ipcRenderer.invoke(IPC_CHANNELS.SUMMARY_GENERATE, type, dateRange),
    get: (date: string, type?: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.SUMMARY_GET, date, type),
    list: (type?: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.SUMMARY_LIST, type),
    toggleVisible: (itemId: string, visible: boolean) =>
      ipcRenderer.invoke(IPC_CHANNELS.SUMMARY_TOGGLE_VISIBLE, itemId, visible),
    export: (summaryId: string, format: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.SUMMARY_EXPORT, summaryId, format),
    getActivities: (date: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.SUMMARY_GET_ACTIVITIES, date),
  },

  schedule: {
    sync: (projectId: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.SCHEDULE_SYNC, projectId),
    getTasks: (date: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.SCHEDULE_GET_TASKS, date),
    getQuadrant: (date: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.SCHEDULE_GET_QUADRANT, date),
    addTask: (task: Record<string, unknown>) =>
      ipcRenderer.invoke(IPC_CHANNELS.SCHEDULE_ADD_TASK, task),
    updateTask: (taskId: string, updates: Record<string, unknown>) =>
      ipcRenderer.invoke(IPC_CHANNELS.SCHEDULE_UPDATE_TASK, taskId, updates),
    deleteTask: (taskId: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.SCHEDULE_DELETE_TASK, taskId),
    listProjects: () =>
      ipcRenderer.invoke(IPC_CHANNELS.SCHEDULE_LIST_PROJECTS),
    addProject: (name: string, feishuProjectId?: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.SCHEDULE_ADD_PROJECT, name, feishuProjectId),
  },

  settings: {
    get: (key: string) => ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_GET, key),
    set: (key: string, value: unknown) =>
      ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_SET, key, value),
    getAll: () => ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_GET_ALL),
  },

  window: {
    togglePanel: () => ipcRenderer.send(IPC_CHANNELS.WINDOW_TOGGLE_PANEL),
    minimize: () => ipcRenderer.send(IPC_CHANNELS.WINDOW_MINIMIZE),
    move: (x: number, y: number) => ipcRenderer.send(IPC_CHANNELS.WINDOW_MOVE, x, y),
    snap: () => ipcRenderer.send(IPC_CHANNELS.WINDOW_SNAP),
    openPage: (page: string) => ipcRenderer.send(IPC_CHANNELS.WINDOW_OPEN_PAGE, page),
  },

  onNavigate: (callback: (page: string) => void) => {
    const handler = (_event: Electron.IpcRendererEvent, page: string) => callback(page);
    ipcRenderer.on('navigate', handler);
    return () => ipcRenderer.removeListener('navigate', handler);
  },
});
