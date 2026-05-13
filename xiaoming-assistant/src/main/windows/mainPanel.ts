import { BrowserWindow, screen } from 'electron';
import path from 'path';
import { PANEL_WIDTH, PANEL_HEIGHT } from '../../shared/constants';

export class MainPanelWindow {
  private window: BrowserWindow | null = null;

  create(): BrowserWindow {
    const { width: screenWidth, height: screenHeight } =
      screen.getPrimaryDisplay().workAreaSize;

    this.window = new BrowserWindow({
      width: PANEL_WIDTH,
      height: PANEL_HEIGHT,
      x: screenWidth - PANEL_WIDTH - 20,
      y: Math.round((screenHeight - PANEL_HEIGHT) / 2),
      frame: false,
      transparent: false,
      resizable: true,
      show: false,
      skipTaskbar: false,
      alwaysOnTop: true,
      webPreferences: {
        preload: path.join(__dirname, '../preload/index.js'),
        contextIsolation: true,
        nodeIntegration: false,
      },
    });

    if (process.env.ELECTRON_RENDERER_URL) {
      this.window.loadURL(process.env.ELECTRON_RENDERER_URL);
    } else {
      this.window.loadFile(path.join(__dirname, '../renderer/index.html'));
    }

    this.window.on('blur', () => {
      // Auto-hide when panel loses focus (optional behavior)
    });

    return this.window;
  }

  toggle(): void {
    if (!this.window) return;

    if (this.window.isVisible()) {
      this.window.hide();
    } else {
      this.window.show();
      this.window.focus();
    }
  }

  show(): void {
    this.window?.show();
    this.window?.focus();
  }

  hide(): void {
    this.window?.hide();
  }

  isVisible(): boolean {
    return this.window?.isVisible() ?? false;
  }

  navigateTo(page: string): void {
    if (this.window) {
      this.window.webContents.send('navigate', page);
      this.show();
    }
  }

  getWindow(): BrowserWindow | null {
    return this.window;
  }

  destroy(): void {
    this.window?.destroy();
    this.window = null;
  }
}
