import { v4 as uuidv4 } from 'uuid';
import dayjs from 'dayjs';
import { getDb } from '../../database/db';
import type { Task, Project } from '../../../shared/types';

export class TaskService {
  // Project management
  createProject(name: string, feishuProjectId?: string): Project {
    const db = getDb();
    const project: Project = {
      id: uuidv4(),
      name,
      feishuProjectId,
      createdAt: Date.now(),
    };

    db.prepare(
      'INSERT INTO projects (id, name, feishu_project_id, created_at) VALUES (?, ?, ?, ?)',
    ).run(project.id, project.name, project.feishuProjectId || null, project.createdAt);

    return project;
  }

  listProjects(): Project[] {
    const db = getDb();
    const rows = db
      .prepare('SELECT * FROM projects ORDER BY created_at DESC')
      .all() as Array<{
      id: string;
      name: string;
      feishu_project_id: string | null;
      cdt_phase: string | null;
      created_at: number;
    }>;

    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      feishuProjectId: r.feishu_project_id || undefined,
      cdtPhase: r.cdt_phase || undefined,
      createdAt: r.created_at,
    }));
  }

  // Task management
  addTask(taskData: Partial<Task>): Task {
    const db = getDb();
    const now = Date.now();
    const task: Task = {
      id: uuidv4(),
      projectId: taskData.projectId || '',
      title: taskData.title || '未命名任务',
      description: taskData.description || '',
      role: taskData.role || '',
      startDate: taskData.startDate || dayjs().format('YYYY-MM-DD'),
      dueDate: taskData.dueDate || dayjs().add(7, 'day').format('YYYY-MM-DD'),
      status: taskData.status || 'pending',
      quadrant: taskData.quadrant || this.calculateQuadrant(taskData),
      source: taskData.source || 'manual',
      cdtPhase: taskData.cdtPhase,
      deliverable: taskData.deliverable,
      createdAt: now,
      updatedAt: now,
    };

    db.prepare(
      `INSERT INTO tasks (id, project_id, title, description, role, start_date, due_date, 
       status, quadrant, source, cdt_phase, deliverable, created_at, updated_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      task.id,
      task.projectId,
      task.title,
      task.description,
      task.role,
      task.startDate,
      task.dueDate,
      task.status,
      task.quadrant,
      task.source,
      task.cdtPhase || null,
      task.deliverable || null,
      task.createdAt,
      task.updatedAt,
    );

    return task;
  }

  updateTask(taskId: string, updates: Partial<Task>): Task | null {
    const db = getDb();
    const existing = this.getTask(taskId);
    if (!existing) return null;

    const updated = { ...existing, ...updates, updatedAt: Date.now() };

    // Recalculate quadrant if dates changed
    if (updates.dueDate || updates.startDate) {
      updated.quadrant = this.calculateQuadrant(updated);
    }

    db.prepare(
      `UPDATE tasks SET title = ?, description = ?, role = ?, start_date = ?, 
       due_date = ?, status = ?, quadrant = ?, cdt_phase = ?, deliverable = ?, updated_at = ?
       WHERE id = ?`,
    ).run(
      updated.title,
      updated.description,
      updated.role,
      updated.startDate,
      updated.dueDate,
      updated.status,
      updated.quadrant,
      updated.cdtPhase || null,
      updated.deliverable || null,
      updated.updatedAt,
      taskId,
    );

    return updated;
  }

  deleteTask(taskId: string): void {
    const db = getDb();
    db.prepare('DELETE FROM tasks WHERE id = ?').run(taskId);
  }

  getTask(taskId: string): Task | null {
    const db = getDb();
    const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId) as {
      id: string;
      project_id: string;
      title: string;
      description: string;
      role: string;
      start_date: string;
      due_date: string;
      status: Task['status'];
      quadrant: 1 | 2 | 3 | 4;
      source: Task['source'];
      cdt_phase: string | null;
      deliverable: string | null;
      created_at: number;
      updated_at: number;
    } | undefined;

    if (!row) return null;
    return this.rowToTask(row);
  }

  getTasksByDate(date: string): Task[] {
    const db = getDb();
    const rows = db
      .prepare(
        `SELECT * FROM tasks 
         WHERE start_date <= ? AND due_date >= ? AND status != 'completed'
         ORDER BY quadrant ASC, due_date ASC`,
      )
      .all(date, date) as Array<{
      id: string;
      project_id: string;
      title: string;
      description: string;
      role: string;
      start_date: string;
      due_date: string;
      status: Task['status'];
      quadrant: 1 | 2 | 3 | 4;
      source: Task['source'];
      cdt_phase: string | null;
      deliverable: string | null;
      created_at: number;
      updated_at: number;
    }>;

    return rows.map((r) => this.rowToTask(r));
  }

  getTasksByQuadrant(date: string): Record<number, Task[]> {
    const tasks = this.getTasksByDate(date);
    const quadrants: Record<number, Task[]> = { 1: [], 2: [], 3: [], 4: [] };

    for (const task of tasks) {
      quadrants[task.quadrant].push(task);
    }

    return quadrants;
  }

  getTasksByProject(projectId: string): Task[] {
    const db = getDb();
    const rows = db
      .prepare('SELECT * FROM tasks WHERE project_id = ? ORDER BY due_date ASC')
      .all(projectId) as Array<{
      id: string;
      project_id: string;
      title: string;
      description: string;
      role: string;
      start_date: string;
      due_date: string;
      status: Task['status'];
      quadrant: 1 | 2 | 3 | 4;
      source: Task['source'];
      cdt_phase: string | null;
      deliverable: string | null;
      created_at: number;
      updated_at: number;
    }>;

    return rows.map((r) => this.rowToTask(r));
  }

  // Auto-check for overdue tasks
  updateOverdueTasks(): number {
    const db = getDb();
    const today = dayjs().format('YYYY-MM-DD');
    const result = db
      .prepare(
        `UPDATE tasks SET status = 'overdue', updated_at = ? 
         WHERE due_date < ? AND status IN ('pending', 'in_progress')`,
      )
      .run(Date.now(), today);

    return result.changes;
  }

  private calculateQuadrant(task: Partial<Task>): 1 | 2 | 3 | 4 {
    const dueDate = task.dueDate
      ? dayjs(task.dueDate)
      : dayjs().add(7, 'day');
    const daysUntilDue = dueDate.diff(dayjs(), 'day');
    const isUrgent = daysUntilDue <= 3;

    // Default to important for CDT deliverables
    const isImportant =
      Boolean(task.cdtPhase) || Boolean(task.deliverable) || daysUntilDue <= 7;

    if (isImportant && isUrgent) return 1;
    if (isImportant && !isUrgent) return 2;
    if (!isImportant && isUrgent) return 3;
    return 4;
  }

  private rowToTask(row: {
    id: string;
    project_id: string;
    title: string;
    description: string;
    role: string;
    start_date: string;
    due_date: string;
    status: Task['status'];
    quadrant: 1 | 2 | 3 | 4;
    source: Task['source'];
    cdt_phase: string | null;
    deliverable: string | null;
    created_at: number;
    updated_at: number;
  }): Task {
    return {
      id: row.id,
      projectId: row.project_id,
      title: row.title,
      description: row.description,
      role: row.role,
      startDate: row.start_date,
      dueDate: row.due_date,
      status: row.status,
      quadrant: row.quadrant,
      source: row.source,
      cdtPhase: row.cdt_phase || undefined,
      deliverable: row.deliverable || undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}

let taskInstance: TaskService | null = null;

export function getTaskService(): TaskService {
  if (!taskInstance) {
    taskInstance = new TaskService();
  }
  return taskInstance;
}
