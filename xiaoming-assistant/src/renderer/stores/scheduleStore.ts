import { create } from 'zustand';
import dayjs from 'dayjs';

interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  role: string;
  startDate: string;
  dueDate: string;
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
  quadrant: 1 | 2 | 3 | 4;
  source: 'feishu' | 'manual' | 'cdt';
  cdtPhase?: string;
  deliverable?: string;
  createdAt: number;
  updatedAt: number;
}

interface Project {
  id: string;
  name: string;
  feishuProjectId?: string;
  createdAt: number;
}

interface ScheduleStore {
  tasks: Task[];
  quadrants: Record<number, Task[]>;
  projects: Project[];
  selectedDate: string;
  selectedProject: string | null;
  viewMode: 'quadrant' | 'list';

  setSelectedDate: (date: string) => void;
  setViewMode: (mode: 'quadrant' | 'list') => void;
  loadTasks: (date?: string) => Promise<void>;
  loadQuadrant: (date?: string) => Promise<void>;
  loadProjects: () => Promise<void>;
  addTask: (task: Partial<Task>) => Promise<void>;
  updateTask: (taskId: string, updates: Partial<Task>) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  addProject: (name: string) => Promise<void>;
}

export const useScheduleStore = create<ScheduleStore>((set, get) => ({
  tasks: [],
  quadrants: { 1: [], 2: [], 3: [], 4: [] },
  projects: [],
  selectedDate: dayjs().format('YYYY-MM-DD'),
  selectedProject: null,
  viewMode: 'quadrant',

  setSelectedDate: (date: string) => {
    set({ selectedDate: date });
    get().loadQuadrant(date);
  },

  setViewMode: (mode) => set({ viewMode: mode }),

  loadTasks: async (date?: string) => {
    const targetDate = date || get().selectedDate;
    const tasks = (await window.xiaoming.schedule.getTasks(targetDate)) as Task[];
    set({ tasks });
  },

  loadQuadrant: async (date?: string) => {
    const targetDate = date || get().selectedDate;
    const quadrants = (await window.xiaoming.schedule.getQuadrant(
      targetDate,
    )) as Record<number, Task[]>;
    set({ quadrants });
  },

  loadProjects: async () => {
    const projects = (await window.xiaoming.schedule.listProjects()) as Project[];
    set({ projects });
  },

  addTask: async (task) => {
    await window.xiaoming.schedule.addTask(task as Record<string, unknown>);
    await get().loadQuadrant();
  },

  updateTask: async (taskId, updates) => {
    await window.xiaoming.schedule.updateTask(
      taskId,
      updates as Record<string, unknown>,
    );
    await get().loadQuadrant();
  },

  deleteTask: async (taskId) => {
    await window.xiaoming.schedule.deleteTask(taskId);
    await get().loadQuadrant();
  },

  addProject: async (name: string) => {
    await window.xiaoming.schedule.addProject(name);
    await get().loadProjects();
  },
}));
