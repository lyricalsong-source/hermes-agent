export const IPC_CHANNELS = {
  // Chat
  CHAT_SEND: 'chat:send',
  CHAT_STREAM: 'chat:stream',
  CHAT_STOP: 'chat:stop',
  CHAT_HISTORY: 'chat:history',
  CHAT_SEARCH: 'chat:search',
  CHAT_NEW_SESSION: 'chat:newSession',
  CHAT_LIST_SESSIONS: 'chat:listSessions',
  CHAT_DELETE_SESSION: 'chat:deleteSession',

  // Summary
  SUMMARY_GENERATE: 'summary:generate',
  SUMMARY_GET: 'summary:get',
  SUMMARY_LIST: 'summary:list',
  SUMMARY_TOGGLE_VISIBLE: 'summary:toggleVisible',
  SUMMARY_EXPORT: 'summary:export',
  SUMMARY_GET_ACTIVITIES: 'summary:getActivities',

  // Schedule
  SCHEDULE_SYNC: 'schedule:sync',
  SCHEDULE_GET_TASKS: 'schedule:getTasks',
  SCHEDULE_UPDATE_TASK: 'schedule:updateTask',
  SCHEDULE_ADD_TASK: 'schedule:addTask',
  SCHEDULE_DELETE_TASK: 'schedule:deleteTask',
  SCHEDULE_GET_QUADRANT: 'schedule:getQuadrant',
  SCHEDULE_LIST_PROJECTS: 'schedule:listProjects',
  SCHEDULE_ADD_PROJECT: 'schedule:addProject',

  // Feishu
  FEISHU_AUTH: 'feishu:auth',
  FEISHU_STATUS: 'feishu:status',
  FEISHU_SEARCH_DOCS: 'feishu:searchDocs',

  // Document search
  DOC_SEARCH: 'doc:search',
  DOC_INDEX: 'doc:index',
  DOC_ADD_WATCH_DIR: 'doc:addWatchDir',

  // Settings
  SETTINGS_GET: 'settings:get',
  SETTINGS_SET: 'settings:set',
  SETTINGS_GET_ALL: 'settings:getAll',

  // Window control
  WINDOW_TOGGLE_PANEL: 'window:togglePanel',
  WINDOW_MINIMIZE: 'window:minimize',
  WINDOW_SNAP: 'window:snap',
  WINDOW_MOVE: 'window:move',
  WINDOW_OPEN_PAGE: 'window:openPage',
} as const;
