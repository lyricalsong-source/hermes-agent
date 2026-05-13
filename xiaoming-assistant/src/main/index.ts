import { app, ipcMain, BrowserWindow } from 'electron';
import { FloatingBallWindow } from './windows/floatingBall';
import { MainPanelWindow } from './windows/mainPanel';
import { TrayManager } from './tray';
import { registerChatHandlers } from './ipc/chatHandlers';
import { registerSummaryHandlers } from './ipc/summaryHandlers';
import { registerScheduleHandlers } from './ipc/scheduleHandlers';
import { closeDb } from './database/db';
import { IPC_CHANNELS } from '../shared/ipcChannels';

let floatingBall: FloatingBallWindow;
let mainPanel: MainPanelWindow;
let trayManager: TrayManager;

function createWindows(): void {
  floatingBall = new FloatingBallWindow();
  mainPanel = new MainPanelWindow();
  trayManager = new TrayManager();

  const ballWindow = floatingBall.create();
  const panelWindow = mainPanel.create();
  trayManager.create(floatingBall, mainPanel);

  // Register IPC handlers
  registerChatHandlers(panelWindow);
  registerSummaryHandlers();
  registerScheduleHandlers();

  // Window control IPC
  ipcMain.on(IPC_CHANNELS.WINDOW_TOGGLE_PANEL, () => {
    mainPanel.toggle();
  });

  ipcMain.on(IPC_CHANNELS.WINDOW_MINIMIZE, () => {
    floatingBall.hide();
  });

  ipcMain.on(IPC_CHANNELS.WINDOW_OPEN_PAGE, (_event, page: string) => {
    mainPanel.navigateTo(page);
  });

  // Settings IPC
  ipcMain.handle(IPC_CHANNELS.SETTINGS_GET, (_event, key: string) => {
    const { getDb } = require('./database/db');
    const db = getDb();
    const row = db
      .prepare('SELECT value FROM settings WHERE key = ?')
      .get(key) as { value: string } | undefined;
    return row ? JSON.parse(row.value) : null;
  });

  ipcMain.handle(IPC_CHANNELS.SETTINGS_SET, (_event, key: string, value: unknown) => {
    const { getDb } = require('./database/db');
    const db = getDb();
    db.prepare(
      'INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, ?)',
    ).run(key, JSON.stringify(value), Date.now());
    return { success: true };
  });

  ipcMain.handle(IPC_CHANNELS.SETTINGS_GET_ALL, () => {
    const { getDb } = require('./database/db');
    const db = getDb();
    const rows = db.prepare('SELECT key, value FROM settings').all() as Array<{
      key: string;
      value: string;
    }>;
    const settings: Record<string, unknown> = {};
    for (const row of rows) {
      try {
        settings[row.key] = JSON.parse(row.value);
      } catch {
        settings[row.key] = row.value;
      }
    }
    return settings;
  });
}

// Single instance lock
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    floatingBall?.show();
    mainPanel?.show();
  });
}

app.whenReady().then(() => {
  createWindows();
});

app.on('window-all-closed', () => {
  // Keep running in tray
});

app.on('before-quit', () => {
  closeDb();
  trayManager?.destroy();
  floatingBall?.destroy();
  mainPanel?.destroy();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindows();
  }
});
