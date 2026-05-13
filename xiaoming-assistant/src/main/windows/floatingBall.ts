import { BrowserWindow, screen, ipcMain } from 'electron';
import path from 'path';
import { IPC_CHANNELS } from '../../shared/ipcChannels';
import { FLOATING_BALL_SIZE } from '../../shared/constants';

export class FloatingBallWindow {
  private window: BrowserWindow | null = null;
  private isDragging = false;

  create(): BrowserWindow {
    const { width: screenWidth } = screen.getPrimaryDisplay().workAreaSize;

    this.window = new BrowserWindow({
      width: FLOATING_BALL_SIZE,
      height: FLOATING_BALL_SIZE,
      x: screenWidth - FLOATING_BALL_SIZE - 20,
      y: 300,
      frame: false,
      transparent: true,
      alwaysOnTop: true,
      resizable: false,
      skipTaskbar: true,
      hasShadow: false,
      webPreferences: {
        preload: path.join(__dirname, '../preload/index.js'),
        contextIsolation: true,
        nodeIntegration: false,
      },
    });

    this.window.setVisibleOnAllWorkspaces(true);

    // Load the floating ball UI
    if (process.env.ELECTRON_RENDERER_URL) {
      this.window.loadURL(`${process.env.ELECTRON_RENDERER_URL}#/ball`);
    } else {
      this.window.loadFile(path.join(__dirname, '../renderer/index.html'), {
        hash: '/ball',
      });
    }

    this.setupIPC();
    return this.window;
  }

  private setupIPC(): void {
    ipcMain.on(IPC_CHANNELS.WINDOW_MOVE, (_event, x: number, y: number) => {
      if (this.window) {
        this.window.setPosition(Math.round(x), Math.round(y));
      }
    });

    ipcMain.on(IPC_CHANNELS.WINDOW_SNAP, () => {
      if (this.window) {
        const [x, y] = this.window.getPosition();
        const snapped = this.snapToEdge(x, y);
        this.window.setPosition(snapped.x, snapped.y);
      }
    });
  }

  private snapToEdge(x: number, y: number): { x: number; y: number } {
    const { width, height } = screen.getPrimaryDisplay().workAreaSize;
    const distLeft = x;
    const distRight = width - x - FLOATING_BALL_SIZE;

    return {
      x: distLeft < distRight ? 0 : width - FLOATING_BALL_SIZE,
      y: Math.max(0, Math.min(y, height - FLOATING_BALL_SIZE)),
    };
  }

  getWindow(): BrowserWindow | null {
    return this.window;
  }

  show(): void {
    this.window?.show();
  }

  hide(): void {
    this.window?.hide();
  }

  destroy(): void {
    this.window?.destroy();
    this.window = null;
  }
}
