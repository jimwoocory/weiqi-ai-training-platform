// utils/constants.js

// 用户角色
const USER_ROLES = {
  STUDENT: 'student',
  TEACHER: 'teacher',
  ADMIN: 'admin'
}

// 用户状态
const USER_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  SUSPENDED: 'suspended'
}

// 练习类型
const PRACTICE_TYPES = {
  OPENING: 'opening',        // 布局
  MIDDLE_GAME: 'middle_game', // 中盘
  ENDGAME: 'endgame',        // 官子
  LIFE_DEATH: 'life_death',  // 死活
  TESUJI: 'tesuji',          // 手筋
  JOSEKI: 'joseki'           // 定式
}

// 练习难度
const PRACTICE_LEVELS = {
  BEGINNER: 'beginner',      // 初级
  INTERMEDIATE: 'intermediate', // 中级
  ADVANCED: 'advanced',      // 高级
  EXPERT: 'expert'           // 专家
}

// 练习状态
const PRACTICE_STATUS = {
  NOT_STARTED: 'not_started',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  ABANDONED: 'abandoned'
}

// 作业状态
const HOMEWORK_STATUS = {
  PENDING: 'pending',        // 待完成
  SUBMITTED: 'submitted',    // 已提交
  GRADED: 'graded',         // 已批改
  OVERDUE: 'overdue'        // 已逾期
}

// 作业类型
const HOMEWORK_TYPES = {
  PRACTICE: 'practice',      // 练习作业
  ANALYSIS: 'analysis',      // 分析作业
  REVIEW: 'review',          // 复盘作业
  CREATIVE: 'creative'       // 创作作业
}

// 等级评测状态
const ASSESSMENT_STATUS = {
  NOT_STARTED: 'not_started',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  EXPIRED: 'expired'
}

// 围棋等级
const WEIQI_LEVELS = {
  // 业余段位
  AMATEUR_1D: '业余1段',
  AMATEUR_2D: '业余2段',
  AMATEUR_3D: '业余3段',
  AMATEUR_4D: '业余4段',
  AMATEUR_5D: '业余5段',
  AMATEUR_6D: '业余6段',
  AMATEUR_7D: '业余7段',

  // 业余级位
  AMATEUR_1K: '业余1级',
  AMATEUR_2K: '业余2级',
  AMATEUR_3K: '业余3级',
  AMATEUR_4K: '业余4级',
  AMATEUR_5K: '业余5级',
  AMATEUR_6K: '业余6级',
  AMATEUR_7K: '业余7级',
  AMATEUR_8K: '业余8级',
  AMATEUR_9K: '业余9级',
  AMATEUR_10K: '业余10级',

  // 入门级
  BEGINNER: '入门'
}

// 对弈模式
const GAME_MODES = {
  QUICK_MATCH: 'quick_match',    // 快速匹配
  CUSTOM_ROOM: 'custom_room',    // 自定义房间
  AI_GAME: 'ai_game',           // 人机对弈
  FRIEND_MATCH: 'friend_match'   // 好友对弈
}

// 对弈状态
const GAME_STATUS = {
  WAITING: 'waiting',           // 等待中
  PLAYING: 'playing',           // 进行中
  FINISHED: 'finished',         // 已结束
  ABANDONED: 'abandoned'        // 已放弃
}

// 对弈结果
const GAME_RESULTS = {
  WIN: 'win',                   // 胜利
  LOSE: 'lose',                 // 失败
  DRAW: 'draw',                 // 和棋
  TIMEOUT: 'timeout',           // 超时
  RESIGN: 'resign',             // 认输
  ABANDONED: 'abandoned'        // 弃权
}

// 棋盘大小
const BOARD_SIZES = {
  SMALL: 9,                     // 9路
  MEDIUM: 13,                   // 13路
  LARGE: 19                     // 19路
}

// 时间控制
const TIME_CONTROLS = {
  BLITZ: { main: 300, increment: 3 },      // 快棋 5+3
  RAPID: { main: 900, increment: 10 },     // 快速 15+10
  CLASSICAL: { main: 1800, increment: 30 }, // 经典 30+30
  UNLIMITED: { main: 0, increment: 0 }      // 无限制
}

// AI难度等级
const AI_LEVELS = {
  EASY: 'easy',                 // 简单
  MEDIUM: 'medium',             // 中等
  HARD: 'hard',                 // 困难
  EXPERT: 'expert'              // 专家
}

// 消息类型
const MESSAGE_TYPES = {
  TEXT: 'text',                 // 文本消息
  IMAGE: 'image',               // 图片消息
  VOICE: 'voice',               // 语音消息
  FILE: 'file',                 // 文件消息
  SYSTEM: 'system'              // 系统消息
}

// 通知类型
const NOTIFICATION_TYPES = {
  HOMEWORK: 'homework',         // 作业通知
  ASSESSMENT: 'assessment',     // 评测通知
  GAME: 'game',                 // 对弈通知
  SYSTEM: 'system',             // 系统通知
  ANNOUNCEMENT: 'announcement'   // 公告通知
}

// 文件类型
const FILE_TYPES = {
  IMAGE: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
  VIDEO: ['mp4', 'avi', 'mov', 'wmv', 'flv'],
  AUDIO: ['mp3', 'wav', 'aac', 'm4a'],
  DOCUMENT: ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt'],
  ARCHIVE: ['zip', 'rar', '7z', 'tar', 'gz']
}

// 分析类型
const ANALYSIS_TYPES = {
  POSITION: 'position',         // 局面分析
  MOVE: 'move',                 // 着法分析
  OPENING: 'opening',           // 开局分析
  ENDGAME: 'endgame'           // 终局分析
}

// 课程状态
const COURSE_STATUS = {
  DRAFT: 'draft',               // 草稿
  PUBLISHED: 'published',       // 已发布
  ARCHIVED: 'archived'          // 已归档
}

// 课程类型
const COURSE_TYPES = {
  BASIC: 'basic',               // 基础课程
  ADVANCED: 'advanced',         // 进阶课程
  SPECIAL: 'special',           // 专题课程
  REVIEW: 'review'              // 复习课程
}

// 班级状态
const CLASS_STATUS = {
  ACTIVE: 'active',             // 活跃
  INACTIVE: 'inactive',         // 不活跃
  GRADUATED: 'graduated'        // 已毕业
}

// 支付状态
const PAYMENT_STATUS = {
  PENDING: 'pending',           // 待支付
  PAID: 'paid',                 // 已支付
  FAILED: 'failed',             // 支付失败
  REFUNDED: 'refunded'          // 已退款
}

// 订单状态
const ORDER_STATUS = {
  PENDING: 'pending',           // 待处理
  CONFIRMED: 'confirmed',       // 已确认
  COMPLETED: 'completed',       // 已完成
  CANCELLED: 'cancelled'        // 已取消
}

// 资源类型
const RESOURCE_TYPES = {
  VIDEO: 'video',               // 视频
  DOCUMENT: 'document',         // 文档
  IMAGE: 'image',               // 图片
  AUDIO: 'audio',               // 音频
  LINK: 'link'                  // 链接
}

// 权限类型
const PERMISSIONS = {
  // 学生权限
  STUDENT_PRACTICE: 'student:practice',
  STUDENT_HOMEWORK: 'student:homework',
  STUDENT_ASSESSMENT: 'student:assessment',
  STUDENT_GAME: 'student:game',

  // 老师权限
  TEACHER_CLASS: 'teacher:class',
  TEACHER_STUDENT: 'teacher:student',
  TEACHER_HOMEWORK: 'teacher:homework',
  TEACHER_RESOURCE: 'teacher:resource',
  TEACHER_ANALYTICS: 'teacher:analytics',

  // 管理员权限
  ADMIN_USER: 'admin:user',
  ADMIN_SYSTEM: 'admin:system',
  ADMIN_ANALYTICS: 'admin:analytics',
  ADMIN_FINANCE: 'admin:finance'
}

// 错误码
const ERROR_CODES = {
  SUCCESS: 200,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  METHOD_NOT_ALLOWED: 405,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503
}

// 存储键名
const STORAGE_KEYS = {
  TOKEN: 'token',
  USER_INFO: 'userInfo',
  SETTINGS: 'settings',
  CACHE_PREFIX: 'cache_',
  TEMP_PREFIX: 'temp_'
}

// 页面路径
const PAGE_PATHS = {
  // 主要页面
  INDEX: '/pages/index/index',
  LOGIN: '/pages/login/index',
  REGISTER: '/pages/register/index',
  PROFILE: '/pages/profile/index',

  // 练习相关
  PRACTICE: '/pages/practice/index',
  PRACTICE_DETAIL: '/pages/practice-detail/index',
  PRACTICE_HISTORY: '/pages/practice-history/index',

  // 作业相关
  HOMEWORK: '/pages/homework/index',
  HOMEWORK_DETAIL: '/pages/homework-detail/index',
  HOMEWORK_SUBMIT: '/pages/homework-submit/index',

  // 评测相关
  ASSESSMENT: '/pages/assessment/index',
  ASSESSMENT_DETAIL: '/pages/assessment-detail/index',
  ASSESSMENT_RESULT: '/pages/assessment-result/index',

  // 教学相关
  TEACHING: '/pages/teaching/index',
  CLASS_DETAIL: '/pages/class-detail/index',
  STUDENT_DETAIL: '/pages/student-detail/index',

  // 对弈相关
  GAME: '/pages/game/index',
  GAME_BOARD: '/pages/game-board/index',
  GAME_HISTORY: '/pages/game-history/index',

  // 拍照分析
  CAMERA: '/pages/camera/index',
  ANALYSIS_RESULT: '/pages/analysis-result/index',

  // 沟通交流
  COMMUNICATION: '/pages/communication/index',
  CHAT: '/pages/chat/index',

  // 数据分析
  ANALYTICS: '/pages/analytics/index'
}

// 默认配置
const DEFAULT_CONFIG = {
  // 分页配置
  PAGE_SIZE: 10,
  MAX_PAGE_SIZE: 100,

  // 文件上传配置
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  MAX_IMAGE_SIZE: 5 * 1024 * 1024,  // 5MB

  // 缓存配置
  CACHE_EXPIRE: 30 * 60 * 1000,     // 30分钟

  // 请求配置
  REQUEST_TIMEOUT: 10000,           // 10秒
  RETRY_COUNT: 3,                   // 重试次数

  // 游戏配置
  DEFAULT_BOARD_SIZE: 19,
  DEFAULT_TIME_CONTROL: TIME_CONTROLS.RAPID,

  // 练习配置
  PRACTICE_TIME_LIMIT: 30 * 60,     // 30分钟
  MAX_PRACTICE_ATTEMPTS: 3,         // 最大尝试次数

  // 评测配置
  ASSESSMENT_TIME_LIMIT: 60 * 60,   // 60分钟
  ASSESSMENT_QUESTION_COUNT: 20,    // 题目数量

  // 聊天配置
  MAX_MESSAGE_LENGTH: 500,          // 最大消息长度
  MESSAGE_PAGE_SIZE: 20,            // 消息分页大小

  // 通知配置
  NOTIFICATION_EXPIRE: 7 * 24 * 60 * 60 * 1000 // 7天
}

// 正则表达式
const REGEX_PATTERNS = {
  PHONE: /^1[3-9]\d{9}$/,
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  ID_CARD: /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/,
  PASSWORD: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/,
  USERNAME: /^[a-zA-Z0-9_]{3,20}$/,
  CHINESE_NAME: /^[\u4e00-\u9fa5]{2,10}$/
}

// 颜色主题
const COLORS = {
  PRIMARY: '#2E8B57',
  SECONDARY: '#1890ff',
  SUCCESS: '#52c41a',
  WARNING: '#faad14',
  ERROR: '#ff4d4f',
  INFO: '#1890ff',

  // 灰度色
  GRAY_1: '#f8f9fa',
  GRAY_2: '#e9ecef',
  GRAY_3: '#dee2e6',
  GRAY_4: '#ced4da',
  GRAY_5: '#adb5bd',
  GRAY_6: '#6c757d',
  GRAY_7: '#495057',
  GRAY_8: '#343a40',
  GRAY_9: '#212529',

  // 文本色
  TEXT_PRIMARY: '#333333',
  TEXT_SECONDARY: '#666666',
  TEXT_PLACEHOLDER: '#999999',
  TEXT_DISABLED: '#cccccc',

  // 背景色
  BG_PRIMARY: '#ffffff',
  BG_SECONDARY: '#f5f5f5',
  BG_TERTIARY: '#fafafa'
}

module.exports = {
  USER_ROLES,
  USER_STATUS,
  PRACTICE_TYPES,
  PRACTICE_LEVELS,
  PRACTICE_STATUS,
  HOMEWORK_STATUS,
  HOMEWORK_TYPES,
  ASSESSMENT_STATUS,
  WEIQI_LEVELS,
  GAME_MODES,
  GAME_STATUS,
  GAME_RESULTS,
  BOARD_SIZES,
  TIME_CONTROLS,
  AI_LEVELS,
  MESSAGE_TYPES,
  NOTIFICATION_TYPES,
  FILE_TYPES,
  ANALYSIS_TYPES,
  COURSE_STATUS,
  COURSE_TYPES,
  CLASS_STATUS,
  PAYMENT_STATUS,
  ORDER_STATUS,
  RESOURCE_TYPES,
  PERMISSIONS,
  ERROR_CODES,
  STORAGE_KEYS,
  PAGE_PATHS,
  DEFAULT_CONFIG,
  REGEX_PATTERNS,
  COLORS
}
