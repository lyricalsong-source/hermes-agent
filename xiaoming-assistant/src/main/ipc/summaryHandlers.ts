import { ipcMain } from 'electron';
import { IPC_CHANNELS } from '../../shared/ipcChannels';
import { getSummaryService } from '../services/summary/summaryService';
import type { DateRange } from '../../shared/types';

export function registerSummaryHandlers(): void {
  const summaryService = getSummaryService();

  ipcMain.handle(
    IPC_CHANNELS.SUMMARY_GENERATE,
    async (_event, type: string, dateRange?: DateRange) => {
      try {
        switch (type) {
          case 'daily': {
            const date = dateRange?.start || new Date().toISOString().split('T')[0];
            return { success: true, data: await summaryService.generateDailySummary(date) };
          }
          case 'weekly': {
            const weekStart = dateRange?.start || new Date().toISOString().split('T')[0];
            return { success: true, data: await summaryService.generateWeeklyReport(weekStart) };
          }
          case 'monthly': {
            const month = dateRange?.start || new Date().toISOString().slice(0, 7);
            return { success: true, data: await summaryService.generateMonthlyReport(month) };
          }
          case 'custom': {
            if (!dateRange) return { success: false, error: '请选择日期范围' };
            return { success: true, data: await summaryService.generateCustomSummary(dateRange) };
          }
          default:
            return { success: false, error: `未知的总结类型: ${type}` };
        }
      } catch (error) {
        const errMsg = error instanceof Error ? error.message : String(error);
        return { success: false, error: errMsg };
      }
    },
  );

  ipcMain.handle(IPC_CHANNELS.SUMMARY_GET, (_event, date: string, type?: string) => {
    return summaryService.getSummary(date, type || 'daily');
  });

  ipcMain.handle(IPC_CHANNELS.SUMMARY_LIST, (_event, type?: string) => {
    return summaryService.listSummaries(type);
  });

  ipcMain.handle(
    IPC_CHANNELS.SUMMARY_TOGGLE_VISIBLE,
    (_event, itemId: string, visible: boolean) => {
      summaryService.toggleItemVisibility(itemId, visible);
      return { success: true };
    },
  );

  ipcMain.handle(
    IPC_CHANNELS.SUMMARY_EXPORT,
    async (_event, summaryId: string, format: string) => {
      try {
        const content = await summaryService.exportSummary(
          summaryId,
          format as 'md' | 'txt',
        );
        return { success: true, content };
      } catch (error) {
        const errMsg = error instanceof Error ? error.message : String(error);
        return { success: false, error: errMsg };
      }
    },
  );

  ipcMain.handle(IPC_CHANNELS.SUMMARY_GET_ACTIVITIES, (_event, date: string) => {
    return summaryService.getActivities(date);
  });
}
