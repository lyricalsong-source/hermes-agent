export const APP_NAME = '小明助手';
export const APP_ID = 'com.xiaoming.assistant';

export const FLOATING_BALL_SIZE = 56;
export const PANEL_WIDTH = 400;
export const PANEL_HEIGHT = 600;

export const DEFAULT_AI_CONFIG = {
  provider: 'anthropic' as const,
  model: 'claude-sonnet-4-20250514',
  apiKey: '',
  maxTokens: 4096,
  temperature: 0.7,
};

export const SUPPORTED_FILE_TYPES = [
  '.docx',
  '.doc',
  '.pdf',
  '.xlsx',
  '.xls',
  '.pptx',
  '.ppt',
  '.txt',
  '.md',
  '.csv',
  '.json',
];

export const CDT_PHASES = [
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
] as const;

export const ROLES = [
  { key: 'design', name: '设计工程师', nameEn: 'Design Engineer' },
  { key: 'verification', name: '验证工程师', nameEn: 'Verification Engineer' },
  { key: 'layout', name: '版图工程师', nameEn: 'Layout Engineer' },
  { key: 'dft', name: 'DFT工程师', nameEn: 'DFT Engineer' },
  { key: 'analog', name: '模拟设计师', nameEn: 'Analog Designer' },
  { key: 'pm', name: '项目经理', nameEn: 'Project Manager' },
  { key: 'architect', name: '系统架构师', nameEn: 'System Architect' },
] as const;

export const ARCHIVE_CRON = '0 22 * * *'; // 每天晚上10点
