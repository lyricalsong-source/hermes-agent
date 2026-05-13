import { Tray, Menu, nativeImage, app } from 'electron';
import path from 'path';
import { FloatingBallWindow } from './windows/floatingBall';
import { MainPanelWindow } from './windows/mainPanel';

export class TrayManager {
  private tray: Tray | null = null;

  create(
    floatingBall: FloatingBallWindow,
    mainPanel: MainPanelWindow,
  ): Tray {
    // Create a simple tray icon (16x16)
    const icon = nativeImage.createEmpty();
    this.tray = new Tray(icon);
    this.tray.setToolTip('小明助手');

    const contextMenu = Menu.buildFromTemplate([
      {
        label: '显示悬浮球',
        click: () => floatingBall.show(),
      },
      {
        label: '打开面板',
        click: () => mainPanel.show(),
      },
      { type: 'separator' },
      {
        label: '小明聊天',
        click: () => mainPanel.navigateTo('/chat'),
      },
      {
        label: '工作总结',
        click: () => mainPanel.navigateTo('/summary'),
      },
      {
        label: '项目日程',
        click: () => mainPanel.navigateTo('/schedule'),
      },
      { type: 'separator' },
      {
        label: '设置',
        click: () => mainPanel.navigateTo('/settings'),
      },
      {
        label: '退出',
        click: () => {
          app.quit();
        },
      },
    ]);

    this.tray.setContextMenu(contextMenu);

    this.tray.on('click', () => {
      mainPanel.toggle();
    });

    return this.tray;
  }

  destroy(): void {
    this.tray?.destroy();
    this.tray = null;
  }
}
