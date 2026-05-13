# 小明助手 (XiaoMing Assistant)

一款运行于 Windows 桌面的常驻悬浮球智能工具，集 AI 智能聊天、工作自动总结、项目日程管理于一体的个人效率助手。

## 功能特性

### 小明聊天
- AI 驱动的智能对话（默认使用 Claude API）
- 本地文档搜索与分析
- 飞书文档搜索与读取
- 上下文记忆和长期记忆
- Hermes Agent 自进化能力

### 工作总结
- 自动监控每日工作活动
- AI 智能生成日报、周报、月报
- 工作项展示/隐藏控制
- 一键导出总结文档
- 每晚 10 点自动归档
- 支持历史回溯总结

### 项目日程
- 飞书日程同步
- 数模芯片 CDT 阶段管理
- 四象限任务排列
- 角色筛选和任务管理
- 任务日期自由调整

## 技术栈

- **桌面框架**: Electron 33+
- **前端**: React 18 + TypeScript + Ant Design 5
- **状态管理**: Zustand
- **数据库**: SQLite (better-sqlite3 + FTS5)
- **AI**: Anthropic Claude API
- **飞书**: @larksuiteoapi/node-sdk
- **构建**: Vite + electron-builder

## 开发

```bash
# 安装依赖
npm install

# 开发模式
npm run dev

# 构建
npm run build

# 打包 Windows 安装包
npm run package:win

# 代码检查
npm run lint
npm run typecheck
```

## 配置

首次使用需要在设置中配置：
1. **AI API Key**: Anthropic Claude API Key
2. **飞书应用**: 飞书开放平台企业自建应用的 App ID 和 App Secret

## 文档

- [产品需求文档 (PRD)](docs/PRD.md)
- [技术设计文档](docs/DESIGN.md)

## 许可证

MIT
