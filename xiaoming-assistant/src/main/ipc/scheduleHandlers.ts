import { ipcMain } from 'electron';
import { IPC_CHANNELS } from '../../shared/ipcChannels';
import { getTaskService } from '../services/schedule/taskService';
import type { Task } from '../../shared/types';

export function registerScheduleHandlers(): void {
  const taskService = getTaskService();

  ipcMain.handle(IPC_CHANNELS.SCHEDULE_LIST_PROJECTS, () => {
    return taskService.listProjects();
  });

  ipcMain.handle(
    IPC_CHANNELS.SCHEDULE_ADD_PROJECT,
    (_event, name: string, feishuProjectId?: string) => {
      return taskService.createProject(name, feishuProjectId);
    },
  );

  ipcMain.handle(IPC_CHANNELS.SCHEDULE_GET_TASKS, (_event, date: string) => {
    taskService.updateOverdueTasks();
    return taskService.getTasksByDate(date);
  });

  ipcMain.handle(IPC_CHANNELS.SCHEDULE_GET_QUADRANT, (_event, date: string) => {
    taskService.updateOverdueTasks();
    return taskService.getTasksByQuadrant(date);
  });

  ipcMain.handle(
    IPC_CHANNELS.SCHEDULE_ADD_TASK,
    (_event, taskData: Partial<Task>) => {
      return taskService.addTask(taskData);
    },
  );

  ipcMain.handle(
    IPC_CHANNELS.SCHEDULE_UPDATE_TASK,
    (_event, taskId: string, updates: Partial<Task>) => {
      const result = taskService.updateTask(taskId, updates);
      if (!result) return { success: false, error: '任务不存在' };
      return { success: true, data: result };
    },
  );

  ipcMain.handle(IPC_CHANNELS.SCHEDULE_DELETE_TASK, (_event, taskId: string) => {
    taskService.deleteTask(taskId);
    return { success: true };
  });

  ipcMain.handle(IPC_CHANNELS.SCHEDULE_SYNC, async (_event, projectId: string) => {
    // Placeholder for Feishu sync
    return { success: true, message: '飞书同步功能将在配置飞书后可用' };
  });
}
