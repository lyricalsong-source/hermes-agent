import { ipcMain, BrowserWindow } from 'electron';
import { IPC_CHANNELS } from '../../shared/ipcChannels';
import { getChatEngine } from '../services/ai/chatEngine';

export function registerChatHandlers(mainWindow: BrowserWindow): void {
  const chatEngine = getChatEngine();

  ipcMain.handle(IPC_CHANNELS.CHAT_NEW_SESSION, (_event, title?: string) => {
    return chatEngine.createSession(title);
  });

  ipcMain.handle(IPC_CHANNELS.CHAT_LIST_SESSIONS, () => {
    return chatEngine.listSessions();
  });

  ipcMain.handle(IPC_CHANNELS.CHAT_DELETE_SESSION, (_event, sessionId: string) => {
    chatEngine.deleteSession(sessionId);
    return { success: true };
  });

  ipcMain.handle(IPC_CHANNELS.CHAT_HISTORY, (_event, sessionId: string) => {
    return chatEngine.getHistory(sessionId);
  });

  ipcMain.handle(
    IPC_CHANNELS.CHAT_SEND,
    async (_event, sessionId: string, message: string) => {
      try {
        const response = await chatEngine.sendMessage(
          sessionId,
          message,
          (token: string) => {
            mainWindow.webContents.send(IPC_CHANNELS.CHAT_STREAM, {
              sessionId,
              token,
            });
          },
        );
        return { success: true, response };
      } catch (error) {
        const errMsg = error instanceof Error ? error.message : String(error);
        return { success: false, error: errMsg };
      }
    },
  );

  ipcMain.handle(IPC_CHANNELS.CHAT_STOP, (_event, sessionId: string) => {
    chatEngine.stopGeneration(sessionId);
    return { success: true };
  });

  ipcMain.handle(IPC_CHANNELS.CHAT_SEARCH, (_event, query: string) => {
    return chatEngine.searchMessages(query);
  });
}
