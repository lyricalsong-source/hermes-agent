# 小明助手 — 技术设计文档

> 版本：v1.0  
> 日期：2026-05-13  
> 作者：Devin  

---

## 1. 技术架构概览

### 1.1 技术选型

| 层级 | 技术方案 | 选型理由 |
|------|----------|----------|
| **桌面框架** | Electron 33+ | 跨平台桌面应用开发，丰富的 Windows 系统 API 支持，成熟的生态 |
| **前端框架** | React 18 + TypeScript | 组件化开发，类型安全，生态丰富 |
| **UI 组件库** | Ant Design 5.x | 企业级组件库，中文友好，开箱即用 |
| **状态管理** | Zustand | 轻量级，TypeScript 友好，适合中小型应用 |
| **本地数据库** | SQLite (better-sqlite3) | 轻量、嵌入式、支持 FTS5 全文搜索 |
| **AI SDK** | Anthropic SDK + LangChain | Claude API 调用 + 链式推理框架 |
| **飞书 SDK** | @larksuiteoapi/node-sdk | 飞书官方 Node.js SDK |
| **构建工具** | Vite + electron-builder | 快速开发构建 + Windows 安装包打包 |
| **进程通信** | Electron IPC | 主进程与渲染进程通信 |
| **定时任务** | node-cron | 轻量级定时任务调度 |
| **文件监控** | chokidar | 跨平台文件系统监控 |
| **文档解析** | mammoth (docx), pdf-parse, xlsx | 多格式文档内容提取 |

### 1.2 系统架构图

```
┌─────────────────────────────────────────────────────────────────┐
│                        Electron 应用                            │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                   渲染进程 (Renderer)                     │   │
│  │                                                          │   │
│  │  ┌─────────┐  ┌─────────────┐  ┌───────────────────┐   │   │
│  │  │ 悬浮球   │  │ 功能面板     │  │ 设置面板           │   │   │
│  │  │ Window  │  │ Panel       │  │ Settings          │   │   │
│  │  └────┬────┘  └──────┬──────┘  └────────┬──────────┘   │   │
│  │       │              │                   │              │   │
│  │  ┌────┴──────────────┴───────────────────┴──────────┐   │   │
│  │  │              React App + Zustand Store            │   │   │
│  │  │                                                   │   │   │
│  │  │  ┌──────────┐ ┌──────────┐ ┌──────────────────┐  │   │   │
│  │  │  │ 小明聊天  │ │ 工作总结  │ │ 项目日程          │  │   │   │
│  │  │  │ Module   │ │ Module   │ │ Module           │  │   │   │
│  │  │  └──────────┘ └──────────┘ └──────────────────┘  │   │   │
│  │  └──────────────────────┬───────────────────────────┘   │   │
│  └─────────────────────────┼───────────────────────────────┘   │
│                            │ IPC Bridge                         │
│  ┌─────────────────────────┼───────────────────────────────┐   │
│  │                   主进程 (Main Process)                   │   │
│  │                                                          │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌───────────┐  │   │
│  │  │ 窗口管理  │ │ 系统托盘  │ │ 快捷键   │ │ 自启管理   │  │   │
│  │  │ Manager  │ │ Tray     │ │ Shortcut │ │ AutoStart │  │   │
│  │  └──────────┘ └──────────┘ └──────────┘ └───────────┘  │   │
│  │                                                          │   │
│  │  ┌───────────────────────────────────────────────────┐  │   │
│  │  │              Service Layer                        │  │   │
│  │  │                                                   │  │   │
│  │  │  ┌─────────┐ ┌──────────┐ ┌──────────────────┐  │  │   │
│  │  │  │ AI      │ │ Feishu   │ │ Document         │  │  │   │
│  │  │  │ Service │ │ Service  │ │ Service          │  │  │   │
│  │  │  └─────────┘ └──────────┘ └──────────────────┘  │  │   │
│  │  │                                                   │  │   │
│  │  │  ┌─────────┐ ┌──────────┐ ┌──────────────────┐  │  │   │
│  │  │  │ Monitor │ │ Schedule │ │ Memory           │  │  │   │
│  │  │  │ Service │ │ Service  │ │ Service          │  │  │   │
│  │  │  └─────────┘ └──────────┘ └──────────────────┘  │  │   │
│  │  └───────────────────────────────────────────────────┘  │   │
│  │                                                          │   │
│  │  ┌───────────────────────────────────────────────────┐  │   │
│  │  │              Data Layer                           │  │   │
│  │  │  ┌──────────┐ ┌──────────┐ ┌──────────────────┐  │  │   │
│  │  │  │ SQLite   │ │ File     │ │ Config           │  │  │   │
│  │  │  │ Database │ │ Storage  │ │ Store            │  │  │   │
│  │  │  └──────────┘ └──────────┘ └──────────────────┘  │  │   │
│  │  └───────────────────────────────────────────────────┘  │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                   外部服务                               │   │
│  │  ┌──────────┐ ┌──────────┐ ┌───────────────────────┐   │   │
│  │  │ Claude   │ │ Feishu   │ │ Hermes Agent          │   │   │
│  │  │ API      │ │ Open API │ │ (Local/Remote)        │   │   │
│  │  └──────────┘ └──────────┘ └───────────────────────┘   │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. 项目结构

```
xiaoming-assistant/
├── docs/                          # 文档
│   ├── PRD.md                     # 产品需求文档
│   └── DESIGN.md                  # 技术设计文档
├── src/
│   ├── main/                      # Electron 主进程
│   │   ├── index.ts               # 应用入口
│   │   ├── windows/               # 窗口管理
│   │   │   ├── floatingBall.ts    # 悬浮球窗口
│   │   │   ├── mainPanel.ts       # 功能面板窗口
│   │   │   └── settings.ts        # 设置窗口
│   │   ├── tray.ts                # 系统托盘
│   │   ├── shortcuts.ts           # 全局快捷键
│   │   ├── autostart.ts           # 开机自启
│   │   ├── ipc/                   # IPC 处理器
│   │   │   ├── chatHandlers.ts    # 聊天相关 IPC
│   │   │   ├── summaryHandlers.ts # 工作总结 IPC
│   │   │   └── scheduleHandlers.ts# 项目日程 IPC
│   │   ├── services/              # 后端服务
│   │   │   ├── ai/                # AI 服务
│   │   │   │   ├── aiService.ts   # AI 调用封装
│   │   │   │   ├── chatEngine.ts  # 聊天引擎（上下文管理）
│   │   │   │   └── prompts.ts     # 提示词模板
│   │   │   ├── feishu/            # 飞书服务
│   │   │   │   ├── feishuClient.ts# 飞书 API 客户端
│   │   │   │   ├── docSearch.ts   # 文档搜索
│   │   │   │   ├── calendar.ts    # 日历同步
│   │   │   │   └── meeting.ts     # 会议纪要
│   │   │   ├── document/          # 文档服务
│   │   │   │   ├── localSearch.ts # 本地文档搜索
│   │   │   │   ├── parser.ts      # 文档解析器
│   │   │   │   └── indexer.ts     # 文档索引器
│   │   │   ├── monitor/           # 监控服务
│   │   │   │   ├── fileMonitor.ts # 文件操作监控
│   │   │   │   ├── screenCapture.ts# 屏幕截图
│   │   │   │   └── activityLog.ts # 活动日志
│   │   │   ├── summary/           # 总结服务
│   │   │   │   ├── dailySummary.ts# 日报生成
│   │   │   │   ├── weeklyReport.ts# 周报生成
│   │   │   │   ├── monthlyReport.ts# 月报生成
│   │   │   │   ├── archiver.ts    # 定时归档
│   │   │   │   └── exporter.ts    # 导出（Word/PDF/MD）
│   │   │   ├── schedule/          # 日程服务
│   │   │   │   ├── taskManager.ts # 任务管理
│   │   │   │   ├── quadrant.ts    # 四象限排列
│   │   │   │   └── cdtPhases.ts   # CDT阶段管理
│   │   │   └── memory/            # 记忆服务
│   │   │       ├── memoryStore.ts # 记忆存储
│   │   │       ├── skillLearner.ts# 技能学习
│   │   │       └── userModel.ts   # 用户建模
│   │   └── database/              # 数据库
│   │       ├── db.ts              # 数据库连接
│   │       ├── migrations/        # 数据库迁移
│   │       └── models/            # 数据模型
│   ├── renderer/                  # Electron 渲染进程 (React)
│   │   ├── index.html             # HTML 入口
│   │   ├── main.tsx               # React 入口
│   │   ├── App.tsx                # 根组件
│   │   ├── components/            # 通用组件
│   │   │   ├── FloatingBall.tsx   # 悬浮球组件
│   │   │   ├── FeaturePanel.tsx   # 功能面板
│   │   │   └── common/            # 通用 UI 组件
│   │   ├── pages/                 # 页面组件
│   │   │   ├── Chat/              # 小明聊天页面
│   │   │   │   ├── ChatPage.tsx
│   │   │   │   ├── MessageList.tsx
│   │   │   │   ├── MessageInput.tsx
│   │   │   │   └── SearchResults.tsx
│   │   │   ├── Summary/           # 工作总结页面
│   │   │   │   ├── SummaryPage.tsx
│   │   │   │   ├── DailyView.tsx
│   │   │   │   ├── WeeklyView.tsx
│   │   │   │   ├── MonthlyView.tsx
│   │   │   │   └── ExportDialog.tsx
│   │   │   └── Schedule/          # 项目日程页面
│   │   │       ├── SchedulePage.tsx
│   │   │       ├── QuadrantView.tsx
│   │   │       ├── TaskList.tsx
│   │   │       ├── TaskEditor.tsx
│   │   │       └── ProjectSelector.tsx
│   │   ├── stores/                # Zustand 状态管理
│   │   │   ├── chatStore.ts
│   │   │   ├── summaryStore.ts
│   │   │   ├── scheduleStore.ts
│   │   │   └── settingsStore.ts
│   │   ├── hooks/                 # 自定义 hooks
│   │   ├── utils/                 # 工具函数
│   │   └── styles/                # 样式文件
│   ├── shared/                    # 主进程/渲染进程共享
│   │   ├── types.ts               # TypeScript 类型定义
│   │   ├── constants.ts           # 常量
│   │   └── ipcChannels.ts         # IPC 通道定义
│   └── preload/                   # Electron preload 脚本
│       └── index.ts               # 安全暴露 API
├── resources/                     # 资源文件
│   ├── icons/                     # 应用图标
│   ├── tray/                      # 托盘图标
│   └── installer/                 # 安装包资源
├── package.json
├── tsconfig.json
├── electron-builder.yml           # 打包配置
├── vite.config.ts                 # Vite 配置
└── README.md
```

---

## 3. 核心模块设计

### 3.1 悬浮球窗口管理

```typescript
// src/main/windows/floatingBall.ts

interface FloatingBallConfig {
  size: number;          // 悬浮球尺寸 (默认 56px)
  opacity: number;       // 透明度 (0.3 ~ 1.0)
  position: { x: number; y: number };  // 位置
  edgeSnap: boolean;     // 边缘吸附
  autoHide: boolean;     // 自动隐藏
}

class FloatingBallWindow {
  private window: BrowserWindow;
  private config: FloatingBallConfig;
  
  constructor() {
    this.window = new BrowserWindow({
      width: 56,
      height: 56,
      frame: false,           // 无边框
      transparent: true,      // 透明背景
      alwaysOnTop: true,      // 始终置顶
      resizable: false,
      skipTaskbar: true,      // 不在任务栏显示
      webPreferences: {
        preload: path.join(__dirname, '../preload/index.js'),
        contextIsolation: true,
        nodeIntegration: false,
      }
    });
  }

  // 边缘吸附：松手后自动移动到最近的屏幕边缘
  snapToEdge(x: number, y: number): { x: number; y: number } {
    const { width, height } = screen.getPrimaryDisplay().workAreaSize;
    const distLeft = x;
    const distRight = width - x - this.config.size;
    
    return {
      x: distLeft < distRight ? 0 : width - this.config.size,
      y: Math.max(0, Math.min(y, height - this.config.size))
    };
  }
}
```

### 3.2 AI 服务设计

```typescript
// src/main/services/ai/aiService.ts

interface AIConfig {
  provider: 'anthropic' | 'openai' | 'openrouter';
  model: string;
  apiKey: string;
  baseUrl?: string;
  maxTokens: number;
  temperature: number;
}

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
  timestamp: number;
}

class AIService {
  private config: AIConfig;
  private client: Anthropic | OpenAI;
  
  // 流式响应，支持实时展示
  async *streamChat(
    messages: ChatMessage[],
    systemPrompt: string
  ): AsyncGenerator<string> {
    const stream = await this.client.messages.create({
      model: this.config.model,
      max_tokens: this.config.maxTokens,
      system: systemPrompt,
      messages: messages.map(m => ({
        role: m.role,
        content: m.content,
      })),
      stream: true,
    });

    for await (const event of stream) {
      if (event.type === 'content_block_delta') {
        yield event.delta.text;
      }
    }
  }

  // 带工具调用的对话（用于资料查找）
  async chatWithTools(
    messages: ChatMessage[],
    tools: Tool[]
  ): Promise<ChatResponse> {
    // 支持 AI 主动调用搜索工具
  }
}
```

### 3.3 聊天引擎（上下文管理）

```typescript
// src/main/services/ai/chatEngine.ts

interface ConversationContext {
  sessionId: string;
  messages: ChatMessage[];
  memories: Memory[];        // 相关长期记忆
  documents: SearchResult[]; // 搜索到的文档
}

class ChatEngine {
  private aiService: AIService;
  private memoryService: MemoryService;
  private documentService: DocumentService;

  // 构建完整的对话上下文
  async buildContext(
    sessionId: string,
    userMessage: string
  ): Promise<ConversationContext> {
    // 1. 获取会话历史
    const history = await this.getSessionHistory(sessionId);
    
    // 2. 检索相关记忆
    const memories = await this.memoryService.searchRelevant(userMessage);
    
    // 3. 判断是否需要搜索文档
    const needsSearch = await this.shouldSearchDocuments(userMessage);
    let documents: SearchResult[] = [];
    if (needsSearch) {
      documents = await this.documentService.search(userMessage);
    }
    
    return { sessionId, messages: history, memories, documents };
  }

  // 系统提示词：注入记忆、文档上下文
  buildSystemPrompt(context: ConversationContext): string {
    let prompt = BASE_SYSTEM_PROMPT;
    
    if (context.memories.length > 0) {
      prompt += `\n\n## 相关记忆\n${this.formatMemories(context.memories)}`;
    }
    
    if (context.documents.length > 0) {
      prompt += `\n\n## 相关文档\n${this.formatDocuments(context.documents)}`;
    }
    
    return prompt;
  }
}
```

### 3.4 本地文档搜索

```typescript
// src/main/services/document/localSearch.ts

interface SearchConfig {
  watchDirs: string[];           // 监控的目录列表
  fileTypes: string[];           // 支持的文件类型
  indexInterval: number;         // 索引更新间隔 (ms)
  maxFileSize: number;           // 最大文件大小
}

class LocalDocumentSearch {
  private db: Database;          // SQLite with FTS5
  private watcher: FSWatcher;

  // 创建 FTS5 全文搜索索引
  async createIndex(): Promise<void> {
    this.db.exec(`
      CREATE VIRTUAL TABLE IF NOT EXISTS documents_fts USING fts5(
        title,
        content,
        file_path,
        file_type,
        modified_at,
        tokenize = 'unicode61'
      );
    `);
  }

  // 搜索文档
  async search(query: string, limit: number = 10): Promise<SearchResult[]> {
    return this.db.prepare(`
      SELECT title, file_path, file_type, modified_at,
             snippet(documents_fts, 1, '<mark>', '</mark>', '...', 32) as snippet,
             rank
      FROM documents_fts
      WHERE documents_fts MATCH ?
      ORDER BY rank
      LIMIT ?
    `).all(query, limit);
  }

  // 解析各类文档
  async parseDocument(filePath: string): Promise<DocumentContent> {
    const ext = path.extname(filePath).toLowerCase();
    switch (ext) {
      case '.docx': return this.parseDocx(filePath);
      case '.pdf':  return this.parsePdf(filePath);
      case '.xlsx': return this.parseXlsx(filePath);
      case '.pptx': return this.parsePptx(filePath);
      case '.md':   return this.parseMarkdown(filePath);
      case '.txt':  return this.parsePlainText(filePath);
      default:      throw new Error(`Unsupported file type: ${ext}`);
    }
  }
}
```

### 3.5 飞书服务

```typescript
// src/main/services/feishu/feishuClient.ts

import * as lark from '@larksuiteoapi/node-sdk';

interface FeishuConfig {
  appId: string;
  appSecret: string;
  userAccessToken?: string;   // OAuth 用户令牌
}

class FeishuService {
  private client: lark.Client;

  constructor(config: FeishuConfig) {
    this.client = new lark.Client({
      appId: config.appId,
      appSecret: config.appSecret,
    });
  }

  // 搜索飞书文档
  async searchDocuments(query: string): Promise<FeishuDoc[]> {
    const res = await this.client.suite.drive.file.search({
      data: { search_key: query, count: 20 },
    });
    return res.data?.files || [];
  }

  // 获取日历事件
  async getCalendarEvents(
    startTime: string,
    endTime: string
  ): Promise<CalendarEvent[]> {
    const res = await this.client.calendar.calendarEvent.list({
      path: { calendar_id: 'primary' },
      params: { start_time: startTime, end_time: endTime },
    });
    return res.data?.items || [];
  }

  // 获取会议纪要
  async getMeetingMinutes(meetingId: string): Promise<string> {
    // 通过会议 API 获取纪要内容
  }

  // OAuth 登录流程
  async startOAuth(): Promise<string> {
    // 返回授权 URL，用户在浏览器中完成授权
    // 本地启动 HTTP 服务器接收回调
  }
}
```

### 3.6 工作监控服务

```typescript
// src/main/services/monitor/activityLog.ts

interface ActivityRecord {
  id: string;
  timestamp: number;
  type: 'file_open' | 'file_edit' | 'file_create' | 
        'feishu_message' | 'feishu_doc_edit' |
        'screen_activity' | 'chat_conversation';
  title: string;
  detail: string;
  category?: string;      // AI 分类结果
  visible: boolean;        // 是否在导出时可见
}

class ActivityMonitor {
  private fileMonitor: FileMonitor;
  private screenCapture: ScreenCapture;
  private db: Database;
  private cronJob: CronJob;

  // 启动所有监控
  start(): void {
    this.fileMonitor.start();
    this.startScreenCapture();
    this.setupArchiveCron();
  }

  // 每天晚上 10:00 归档
  setupArchiveCron(): void {
    this.cronJob = new CronJob('0 22 * * *', async () => {
      await this.archiveDaily();
    });
    this.cronJob.start();
  }

  // 归档当日活动
  async archiveDaily(): Promise<void> {
    const today = new Date().toISOString().split('T')[0];
    const activities = await this.getActivities(today);
    
    // AI 分类和总结
    const categorized = await this.aiCategorize(activities);
    
    // 保存归档
    await this.saveArchive(today, categorized);
  }
}
```

### 3.7 工作总结生成

```typescript
// src/main/services/summary/dailySummary.ts

interface DailySummary {
  date: string;
  categories: WorkCategory[];
  meetings: MeetingSummary[];
  highlights: string[];
  totalWorkHours: number;
  items: SummaryItem[];
}

interface SummaryItem {
  id: string;
  content: string;
  category: string;
  visible: boolean;     // 展示/隐藏控制
  source: string;       // 来源（飞书/本地/屏幕等）
}

class SummaryGenerator {
  // 生成日报
  async generateDailySummary(date: string): Promise<DailySummary> {
    // 1. 收集当日活动
    const activities = await this.activityMonitor.getActivities(date);
    
    // 2. 获取当日日程
    const calendar = await this.feishu.getCalendarEvents(date);
    
    // 3. 获取会议纪要
    const meetings = await this.getMeetingMinutes(date);
    
    // 4. 获取聊天记录
    const chatLogs = await this.getChatLogs(date);
    
    // 5. AI 综合分析生成总结
    const summary = await this.aiService.generateSummary({
      activities, calendar, meetings, chatLogs
    });
    
    return summary;
  }

  // 生成周报
  async generateWeeklyReport(weekStart: string): Promise<WeeklyReport> {
    const dailySummaries = await this.getDailySummaries(weekStart, 7);
    return this.aiService.generateWeeklyReport(dailySummaries);
  }

  // 生成月报
  async generateMonthlyReport(month: string): Promise<MonthlyReport> {
    const weeklyReports = await this.getWeeklyReports(month);
    return this.aiService.generateMonthlyReport(weeklyReports);
  }

  // 历史回溯（基于飞书文档日期）
  async generateHistoricalSummary(
    startDate: string,
    endDate: string
  ): Promise<HistoricalSummary> {
    const docs = await this.feishu.getDocsByDateRange(startDate, endDate);
    return this.aiService.generateHistoricalSummary(docs);
  }

  // 导出文档
  async exportSummary(
    summary: DailySummary | WeeklyReport | MonthlyReport,
    format: 'docx' | 'pdf' | 'md'
  ): Promise<string> {
    // 仅导出 visible=true 的项目
    const visibleItems = summary.items.filter(i => i.visible);
    // 生成文档并返回文件路径
  }
}
```

### 3.8 项目日程与四象限管理

```typescript
// src/main/services/schedule/taskManager.ts

interface Task {
  id: string;
  title: string;
  description: string;
  project: string;
  role: string;               // 角色
  startDate: string;
  dueDate: string;
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
  priority: 'urgent_important' | 'important' | 'urgent' | 'neither';
  quadrant: 1 | 2 | 3 | 4;   // 四象限
  source: 'feishu' | 'manual' | 'cdt';
  cdtPhase?: string;          // CDT 阶段
  deliverable?: string;       // 交付件
}

class TaskManager {
  // 从飞书同步项目任务
  async syncFromFeishu(projectId: string, role?: string): Promise<Task[]> {
    const events = await this.feishu.getProjectEvents(projectId);
    const tasks = events
      .filter(e => !role || e.role === role)
      .map(e => this.eventToTask(e));
    
    await this.saveTasks(tasks);
    return tasks;
  }

  // 智能分配四象限
  assignQuadrant(task: Task): number {
    const daysUntilDue = this.getDaysUntilDue(task.dueDate);
    const isUrgent = daysUntilDue <= 3;
    const isImportant = this.evaluateImportance(task);

    if (isImportant && isUrgent) return 1;      // 重要且紧急
    if (isImportant && !isUrgent) return 2;     // 重要不紧急
    if (!isImportant && isUrgent) return 3;     // 紧急不重要
    return 4;                                     // 不重要不紧急
  }

  // 获取每日重点工作
  async getDailyFocus(date: string): Promise<Task[]> {
    const tasks = await this.getTasksByDate(date);
    return tasks
      .sort((a, b) => a.quadrant - b.quadrant)
      .slice(0, 10); // 每日最多展示 10 项重点
  }

  // 更新任务日期
  async updateTaskDates(
    taskId: string,
    startDate?: string,
    dueDate?: string
  ): Promise<Task> {
    // 更新并重新计算四象限
  }

  // 手动增删任务
  async addTask(task: Partial<Task>): Promise<Task>;
  async deleteTask(taskId: string): Promise<void>;
}
```

### 3.9 CDT 阶段管理

```typescript
// src/main/services/schedule/cdtPhases.ts

// 数模芯片 CDT 标准阶段
const CDT_PHASES = [
  {
    phase: 'Specification',
    name: '规格定义',
    deliverables: ['产品规格书', '功能规格书', '测试规格书'],
  },
  {
    phase: 'Architecture',
    name: '架构设计',
    deliverables: ['架构设计文档', '模块划分文档', '接口定义文档'],
  },
  {
    phase: 'Design',
    name: '详细设计',
    deliverables: ['RTL代码', '设计文档', '仿真测试计划'],
  },
  {
    phase: 'Verification',
    name: '验证',
    deliverables: ['验证计划', '测试用例', '覆盖率报告', 'Bug报告'],
  },
  {
    phase: 'Synthesis',
    name: '综合',
    deliverables: ['综合报告', '时序报告', '面积报告'],
  },
  {
    phase: 'Physical Design',
    name: '物理设计/版图',
    deliverables: ['版图文件', 'DRC报告', 'LVS报告', 'ERC报告'],
  },
  {
    phase: 'Tape-out',
    name: '流片',
    deliverables: ['GDSII文件', '流片检查清单', '最终签核报告'],
  },
  {
    phase: 'Silicon Validation',
    name: '硅验证',
    deliverables: ['测试报告', '良率报告', '特性报告'],
  },
];

// 角色定义
const ROLES = [
  'Design Engineer',        // 设计工程师
  'Verification Engineer',  // 验证工程师
  'Layout Engineer',        // 版图工程师
  'DFT Engineer',          // DFT工程师
  'Analog Designer',        // 模拟设计师
  'Project Manager',        // 项目经理
  'System Architect',       // 系统架构师
];
```

### 3.10 记忆与进化系统

```typescript
// src/main/services/memory/memoryStore.ts

interface Memory {
  id: string;
  content: string;
  type: 'fact' | 'preference' | 'skill' | 'context';
  importance: number;     // 0-1
  createdAt: number;
  lastAccessed: number;
  accessCount: number;
}

interface Skill {
  id: string;
  name: string;
  description: string;
  trigger: string;        // 触发条件
  procedure: string;      // 执行步骤
  learnedFrom: string;    // 学习来源（对话 ID）
  version: number;
  successRate: number;
}

class MemoryService {
  private db: Database;

  // 存储新记忆
  async store(content: string, type: Memory['type']): Promise<Memory>;

  // 语义搜索相关记忆
  async searchRelevant(query: string, limit: number = 5): Promise<Memory[]> {
    // 使用 FTS5 + AI embedding 相似度
    return this.db.prepare(`
      SELECT * FROM memories_fts
      WHERE memories_fts MATCH ?
      ORDER BY rank * importance DESC
      LIMIT ?
    `).all(query, limit);
  }

  // 定期整理记忆（合并、遗忘不重要的）
  async consolidate(): Promise<void>;

  // 从对话中学习新技能
  async learnSkill(conversation: ChatMessage[]): Promise<Skill | null>;

  // 技能自进化：使用过程中改进
  async improveSkill(skillId: string, feedback: string): Promise<Skill>;
}
```

---

## 4. 数据库设计

### 4.1 SQLite 表结构

```sql
-- 聊天会话
CREATE TABLE chat_sessions (
  id TEXT PRIMARY KEY,
  title TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- 聊天消息
CREATE TABLE chat_messages (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES chat_sessions(id),
  role TEXT NOT NULL CHECK (role IN ('system', 'user', 'assistant')),
  content TEXT NOT NULL,
  timestamp INTEGER NOT NULL
);

-- 全文搜索索引 - 聊天
CREATE VIRTUAL TABLE chat_messages_fts USING fts5(
  content, tokenize='unicode61'
);

-- 本地文档索引
CREATE VIRTUAL TABLE documents_fts USING fts5(
  title, content, file_path, file_type, modified_at,
  tokenize='unicode61'
);

-- 活动记录
CREATE TABLE activities (
  id TEXT PRIMARY KEY,
  timestamp INTEGER NOT NULL,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  detail TEXT,
  category TEXT,
  visible INTEGER DEFAULT 1,
  archived INTEGER DEFAULT 0,
  date TEXT NOT NULL -- YYYY-MM-DD
);

-- 工作总结
CREATE TABLE summaries (
  id TEXT PRIMARY KEY,
  date TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('daily', 'weekly', 'monthly', 'custom')),
  content TEXT NOT NULL,
  visible_content TEXT, -- 仅展示部分
  created_at INTEGER NOT NULL,
  exported INTEGER DEFAULT 0
);

-- 项目
CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  feishu_project_id TEXT,
  cdt_phase TEXT,
  created_at INTEGER NOT NULL
);

-- 任务
CREATE TABLE tasks (
  id TEXT PRIMARY KEY,
  project_id TEXT REFERENCES projects(id),
  title TEXT NOT NULL,
  description TEXT,
  role TEXT,
  start_date TEXT,
  due_date TEXT,
  status TEXT DEFAULT 'pending',
  quadrant INTEGER CHECK (quadrant BETWEEN 1 AND 4),
  source TEXT DEFAULT 'manual',
  cdt_phase TEXT,
  deliverable TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- 记忆
CREATE TABLE memories (
  id TEXT PRIMARY KEY,
  content TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('fact', 'preference', 'skill', 'context')),
  importance REAL DEFAULT 0.5,
  created_at INTEGER NOT NULL,
  last_accessed INTEGER,
  access_count INTEGER DEFAULT 0
);

-- 全文搜索索引 - 记忆
CREATE VIRTUAL TABLE memories_fts USING fts5(
  content, tokenize='unicode61'
);

-- 技能
CREATE TABLE skills (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  trigger_pattern TEXT,
  procedure TEXT,
  learned_from TEXT,
  version INTEGER DEFAULT 1,
  success_rate REAL DEFAULT 0.0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- 配置
CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
```

---

## 5. IPC 通信设计

### 5.1 通道定义

```typescript
// src/shared/ipcChannels.ts

export const IPC_CHANNELS = {
  // 聊天
  CHAT_SEND: 'chat:send',
  CHAT_STREAM: 'chat:stream',         // 流式响应
  CHAT_HISTORY: 'chat:history',
  CHAT_SEARCH: 'chat:search',
  CHAT_NEW_SESSION: 'chat:newSession',
  CHAT_LIST_SESSIONS: 'chat:listSessions',

  // 工作总结
  SUMMARY_GENERATE: 'summary:generate',
  SUMMARY_GET: 'summary:get',
  SUMMARY_TOGGLE_VISIBLE: 'summary:toggleVisible',
  SUMMARY_EXPORT: 'summary:export',
  SUMMARY_GET_ACTIVITIES: 'summary:getActivities',

  // 项目日程
  SCHEDULE_SYNC: 'schedule:sync',
  SCHEDULE_GET_TASKS: 'schedule:getTasks',
  SCHEDULE_UPDATE_TASK: 'schedule:updateTask',
  SCHEDULE_ADD_TASK: 'schedule:addTask',
  SCHEDULE_DELETE_TASK: 'schedule:deleteTask',
  SCHEDULE_GET_QUADRANT: 'schedule:getQuadrant',

  // 飞书
  FEISHU_AUTH: 'feishu:auth',
  FEISHU_STATUS: 'feishu:status',
  FEISHU_SEARCH_DOCS: 'feishu:searchDocs',

  // 设置
  SETTINGS_GET: 'settings:get',
  SETTINGS_SET: 'settings:set',

  // 窗口控制
  WINDOW_TOGGLE_PANEL: 'window:togglePanel',
  WINDOW_MINIMIZE: 'window:minimize',
  WINDOW_SNAP: 'window:snap',
} as const;
```

### 5.2 Preload 安全桥接

```typescript
// src/preload/index.ts

import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('xiaoming', {
  // 聊天
  chat: {
    send: (sessionId: string, message: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.CHAT_SEND, sessionId, message),
    onStream: (callback: (chunk: string) => void) =>
      ipcRenderer.on(IPC_CHANNELS.CHAT_STREAM, (_, chunk) => callback(chunk)),
    getHistory: (sessionId: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.CHAT_HISTORY, sessionId),
    search: (query: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.CHAT_SEARCH, query),
  },
  
  // 工作总结
  summary: {
    generate: (type: string, dateRange?: DateRange) =>
      ipcRenderer.invoke(IPC_CHANNELS.SUMMARY_GENERATE, type, dateRange),
    get: (date: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.SUMMARY_GET, date),
    toggleVisible: (itemId: string, visible: boolean) =>
      ipcRenderer.invoke(IPC_CHANNELS.SUMMARY_TOGGLE_VISIBLE, itemId, visible),
    export: (summaryId: string, format: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.SUMMARY_EXPORT, summaryId, format),
  },
  
  // 项目日程
  schedule: {
    sync: (projectId: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.SCHEDULE_SYNC, projectId),
    getTasks: (date: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.SCHEDULE_GET_TASKS, date),
    updateTask: (taskId: string, updates: Partial<Task>) =>
      ipcRenderer.invoke(IPC_CHANNELS.SCHEDULE_UPDATE_TASK, taskId, updates),
    addTask: (task: Partial<Task>) =>
      ipcRenderer.invoke(IPC_CHANNELS.SCHEDULE_ADD_TASK, task),
    deleteTask: (taskId: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.SCHEDULE_DELETE_TASK, taskId),
    getQuadrant: (date: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.SCHEDULE_GET_QUADRANT, date),
  },

  // 设置
  settings: {
    get: (key: string) => ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_GET, key),
    set: (key: string, value: any) =>
      ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_SET, key, value),
  },

  // 飞书
  feishu: {
    auth: () => ipcRenderer.invoke(IPC_CHANNELS.FEISHU_AUTH),
    status: () => ipcRenderer.invoke(IPC_CHANNELS.FEISHU_STATUS),
  },
});
```

---

## 6. 打包与分发

### 6.1 electron-builder 配置

```yaml
# electron-builder.yml
appId: com.xiaoming.assistant
productName: 小明助手
copyright: Copyright © 2026
directories:
  output: dist
  buildResources: resources
win:
  target:
    - target: nsis
      arch: [x64]
  icon: resources/icons/icon.ico
nsis:
  oneClick: false
  allowToChangeInstallationDirectory: true
  installerIcon: resources/icons/installer.ico
  uninstallerIcon: resources/icons/uninstaller.ico
  installerHeaderIcon: resources/icons/icon.ico
  createDesktopShortcut: true
  createStartMenuShortcut: true
  shortcutName: 小明助手
  language: 2052  # 简体中文
```

### 6.2 自动更新

```typescript
// 使用 electron-updater 实现自动更新
import { autoUpdater } from 'electron-updater';

autoUpdater.autoDownload = false;
autoUpdater.checkForUpdates();
autoUpdater.on('update-available', (info) => {
  // 通知用户有新版本
});
```

---

## 7. 安全设计

### 7.1 API Key 存储
- 使用 `electron-store` + `safeStorage` API 加密存储
- Key 仅在主进程中使用，不传递到渲染进程

```typescript
import Store from 'electron-store';
import { safeStorage } from 'electron';

const store = new Store({
  encryptionKey: 'xiaoming-secure-key',
});

function saveApiKey(key: string, value: string): void {
  const encrypted = safeStorage.encryptString(value);
  store.set(`apiKeys.${key}`, encrypted.toString('base64'));
}

function getApiKey(key: string): string {
  const encrypted = Buffer.from(store.get(`apiKeys.${key}`) as string, 'base64');
  return safeStorage.decryptString(encrypted);
}
```

### 7.2 权限隔离
- 渲染进程通过 `contextBridge` 暴露有限 API
- `contextIsolation: true`, `nodeIntegration: false`
- 敏感操作（文件访问、API 调用）仅在主进程执行

---

## 8. 开发与构建

### 8.1 开发命令

```bash
# 安装依赖
npm install

# 开发模式
npm run dev

# 构建
npm run build

# 打包 Windows 安装包
npm run package:win

# 运行测试
npm test

# 代码检查
npm run lint
npm run typecheck
```

### 8.2 技术依赖清单

```json
{
  "dependencies": {
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "antd": "^5.22.0",
    "@ant-design/icons": "^5.6.0",
    "zustand": "^5.0.0",
    "@anthropic-ai/sdk": "^0.40.0",
    "@larksuiteoapi/node-sdk": "^1.40.0",
    "better-sqlite3": "^11.8.0",
    "chokidar": "^4.0.0",
    "node-cron": "^3.0.0",
    "mammoth": "^1.8.0",
    "pdf-parse": "^1.1.0",
    "xlsx": "^0.18.0",
    "electron-store": "^10.0.0",
    "electron-updater": "^6.3.0",
    "marked": "^15.0.0",
    "highlight.js": "^11.11.0",
    "uuid": "^11.0.0",
    "dayjs": "^1.11.0"
  },
  "devDependencies": {
    "electron": "^33.0.0",
    "electron-builder": "^25.1.0",
    "@electron/vite": "^2.3.0",
    "vite": "^6.0.0",
    "typescript": "^5.7.0",
    "@types/react": "^18.3.0",
    "@types/better-sqlite3": "^7.6.0",
    "eslint": "^9.17.0",
    "vitest": "^2.1.0"
  }
}
```

---

## 9. 风险与缓解

| 风险 | 影响 | 缓解措施 |
|------|------|----------|
| 飞书 API 权限审批不通过 | 无法集成飞书 | 优先本地功能开发，飞书集成作为增强功能 |
| AI API 费用过高 | 运营成本 | 支持本地模型（Ollama）作为备选 |
| 屏幕监控隐私敏感 | 用户抵触 | 明确提示、本地存储、可关闭 |
| Electron 内存占用大 | 性能问题 | 延迟加载、内存优化、进程管理 |
| 中文 FTS5 分词效果 | 搜索质量 | 考虑集成 jieba 分词或使用 AI embedding |

---

## 10. 后续扩展

- **本地模型支持**：集成 Ollama，支持离线 AI 对话
- **多语言支持**：支持英文界面
- **团队协作**：支持团队内共享日程和任务
- **插件系统**：支持第三方插件扩展功能
- **macOS 版本**：跨平台支持
- **移动端同步**：通过云服务同步数据到手机
