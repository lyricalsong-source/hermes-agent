import { v4 as uuidv4 } from 'uuid';
import dayjs from 'dayjs';
import { getDb } from '../../database/db';
import { getAIService } from '../ai/aiService';
import {
  SUMMARY_SYSTEM_PROMPT,
  WEEKLY_REPORT_PROMPT,
  MONTHLY_REPORT_PROMPT,
} from '../ai/prompts';
import type {
  ActivityRecord,
  DailySummary,
  SummaryItem,
  DateRange,
} from '../../../shared/types';

export class SummaryService {
  logActivity(activity: Omit<ActivityRecord, 'id' | 'date'>): ActivityRecord {
    const db = getDb();
    const record: ActivityRecord = {
      ...activity,
      id: uuidv4(),
      date: dayjs(activity.timestamp).format('YYYY-MM-DD'),
    };

    db.prepare(
      `INSERT INTO activities (id, timestamp, type, title, detail, category, visible, date) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      record.id,
      record.timestamp,
      record.type,
      record.title,
      record.detail,
      record.category || null,
      record.visible ? 1 : 0,
      record.date,
    );

    return record;
  }

  getActivities(date: string): ActivityRecord[] {
    const db = getDb();
    const rows = db
      .prepare(
        'SELECT * FROM activities WHERE date = ? ORDER BY timestamp ASC',
      )
      .all(date) as Array<{
      id: string;
      timestamp: number;
      type: ActivityRecord['type'];
      title: string;
      detail: string;
      category: string | null;
      visible: number;
      date: string;
    }>;

    return rows.map((row) => ({
      id: row.id,
      timestamp: row.timestamp,
      type: row.type,
      title: row.title,
      detail: row.detail,
      category: row.category || undefined,
      visible: row.visible === 1,
      date: row.date,
    }));
  }

  getActivitiesByRange(startDate: string, endDate: string): ActivityRecord[] {
    const db = getDb();
    const rows = db
      .prepare(
        'SELECT * FROM activities WHERE date >= ? AND date <= ? ORDER BY timestamp ASC',
      )
      .all(startDate, endDate) as Array<{
      id: string;
      timestamp: number;
      type: ActivityRecord['type'];
      title: string;
      detail: string;
      category: string | null;
      visible: number;
      date: string;
    }>;

    return rows.map((row) => ({
      id: row.id,
      timestamp: row.timestamp,
      type: row.type,
      title: row.title,
      detail: row.detail,
      category: row.category || undefined,
      visible: row.visible === 1,
      date: row.date,
    }));
  }

  async generateDailySummary(date: string): Promise<DailySummary> {
    const activities = this.getActivities(date);
    const aiService = getAIService();

    let content: string;
    const items: SummaryItem[] = [];

    if (activities.length === 0) {
      content = `## 工作总结 - ${date}\n\n暂无工作记录。`;
    } else {
      const activitiesText = activities
        .map(
          (a) =>
            `[${dayjs(a.timestamp).format('HH:mm')}] [${a.type}] ${a.title}: ${a.detail}`,
        )
        .join('\n');

      if (aiService.isConfigured()) {
        content = await aiService.generateSummary(
          activitiesText,
          SUMMARY_SYSTEM_PROMPT,
        );
      } else {
        content = `## 工作总结 - ${date}\n\n${activitiesText}`;
      }

      for (const activity of activities) {
        items.push({
          id: activity.id,
          content: `${activity.title}: ${activity.detail}`,
          category: activity.category || '其他',
          visible: activity.visible,
          source: activity.type,
        });
      }
    }

    const summary: DailySummary = {
      id: uuidv4(),
      date,
      type: 'daily',
      content,
      items,
      createdAt: Date.now(),
      exported: false,
    };

    this.saveSummary(summary);
    return summary;
  }

  async generateWeeklyReport(weekStartDate: string): Promise<DailySummary> {
    const aiService = getAIService();
    const startDate = dayjs(weekStartDate);
    const endDate = startDate.add(6, 'day');

    const dailySummaries: DailySummary[] = [];
    for (let i = 0; i < 7; i++) {
      const date = startDate.add(i, 'day').format('YYYY-MM-DD');
      const existing = this.getSummary(date, 'daily');
      if (existing) {
        dailySummaries.push(existing);
      }
    }

    const combinedContent = dailySummaries
      .map((s) => s.content)
      .join('\n\n---\n\n');

    let content: string;
    if (aiService.isConfigured() && combinedContent.length > 0) {
      content = await aiService.generateSummary(
        combinedContent,
        WEEKLY_REPORT_PROMPT,
      );
    } else {
      content = `## 周报 - ${startDate.format('YYYY-MM-DD')} ~ ${endDate.format('YYYY-MM-DD')}\n\n${combinedContent || '暂无数据'}`;
    }

    const summary: DailySummary = {
      id: uuidv4(),
      date: weekStartDate,
      type: 'weekly',
      content,
      items: [],
      createdAt: Date.now(),
      exported: false,
    };

    this.saveSummary(summary);
    return summary;
  }

  async generateMonthlyReport(month: string): Promise<DailySummary> {
    const aiService = getAIService();
    const db = getDb();

    const rows = db
      .prepare(
        `SELECT * FROM summaries WHERE type = 'weekly' AND date LIKE ? ORDER BY date ASC`,
      )
      .all(`${month}%`) as Array<{
      id: string;
      date: string;
      type: string;
      content: string;
      items_json: string | null;
      created_at: number;
      exported: number;
    }>;

    const weeklies = rows.map((r) => r.content).join('\n\n---\n\n');

    let content: string;
    if (aiService.isConfigured() && weeklies.length > 0) {
      content = await aiService.generateSummary(
        weeklies,
        MONTHLY_REPORT_PROMPT,
      );
    } else {
      content = `## 月报 - ${month}\n\n${weeklies || '暂无数据'}`;
    }

    const summary: DailySummary = {
      id: uuidv4(),
      date: month,
      type: 'monthly',
      content,
      items: [],
      createdAt: Date.now(),
      exported: false,
    };

    this.saveSummary(summary);
    return summary;
  }

  async generateCustomSummary(dateRange: DateRange): Promise<DailySummary> {
    const activities = this.getActivitiesByRange(dateRange.start, dateRange.end);
    const aiService = getAIService();

    const activitiesText = activities
      .map(
        (a) =>
          `[${dayjs(a.timestamp).format('YYYY-MM-DD HH:mm')}] [${a.type}] ${a.title}: ${a.detail}`,
      )
      .join('\n');

    let content: string;
    if (aiService.isConfigured() && activitiesText.length > 0) {
      content = await aiService.generateSummary(
        `请总结以下 ${dateRange.start} 至 ${dateRange.end} 期间的工作记录：\n\n${activitiesText}`,
        SUMMARY_SYSTEM_PROMPT,
      );
    } else {
      content = `## 工作总结 - ${dateRange.start} ~ ${dateRange.end}\n\n${activitiesText || '暂无数据'}`;
    }

    const summary: DailySummary = {
      id: uuidv4(),
      date: dateRange.start,
      type: 'custom',
      content,
      items: [],
      createdAt: Date.now(),
      exported: false,
    };

    this.saveSummary(summary);
    return summary;
  }

  toggleItemVisibility(itemId: string, visible: boolean): void {
    const db = getDb();
    db.prepare('UPDATE activities SET visible = ? WHERE id = ?').run(
      visible ? 1 : 0,
      itemId,
    );
  }

  getSummary(date: string, type: string): DailySummary | null {
    const db = getDb();
    const row = db
      .prepare(
        'SELECT * FROM summaries WHERE date = ? AND type = ? ORDER BY created_at DESC LIMIT 1',
      )
      .get(date, type) as {
      id: string;
      date: string;
      type: 'daily' | 'weekly' | 'monthly' | 'custom';
      content: string;
      items_json: string | null;
      created_at: number;
      exported: number;
    } | undefined;

    if (!row) return null;

    return {
      id: row.id,
      date: row.date,
      type: row.type,
      content: row.content,
      items: row.items_json ? JSON.parse(row.items_json) : [],
      createdAt: row.created_at,
      exported: row.exported === 1,
    };
  }

  listSummaries(
    type?: string,
  ): Array<{ id: string; date: string; type: string; createdAt: number }> {
    const db = getDb();
    const query = type
      ? 'SELECT id, date, type, created_at FROM summaries WHERE type = ? ORDER BY date DESC'
      : 'SELECT id, date, type, created_at FROM summaries ORDER BY date DESC';

    const rows = (type
      ? db.prepare(query).all(type)
      : db.prepare(query).all()) as Array<{
      id: string;
      date: string;
      type: string;
      created_at: number;
    }>;

    return rows.map((r) => ({
      id: r.id,
      date: r.date,
      type: r.type,
      createdAt: r.created_at,
    }));
  }

  private saveSummary(summary: DailySummary): void {
    const db = getDb();
    db.prepare(
      `INSERT OR REPLACE INTO summaries (id, date, type, content, items_json, created_at, exported) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      summary.id,
      summary.date,
      summary.type,
      summary.content,
      JSON.stringify(summary.items),
      summary.createdAt,
      summary.exported ? 1 : 0,
    );
  }

  async exportSummary(
    summaryId: string,
    format: 'md' | 'txt',
  ): Promise<string> {
    const db = getDb();
    const row = db
      .prepare('SELECT content FROM summaries WHERE id = ?')
      .get(summaryId) as { content: string } | undefined;

    if (!row) throw new Error('Summary not found');
    return row.content;
  }
}

let summaryInstance: SummaryService | null = null;

export function getSummaryService(): SummaryService {
  if (!summaryInstance) {
    summaryInstance = new SummaryService();
  }
  return summaryInstance;
}
