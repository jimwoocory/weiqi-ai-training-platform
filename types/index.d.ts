// 微信小程序类型定义

declare namespace WechatMiniprogram {
  interface Page {
    route?: string
  }
}

// 全局类型定义
declare global {
  interface IAppOption {
    globalData: {
      userInfo?: WechatMiniprogram.UserInfo
      token?: string
      userRole?: UserRole
      isLogin?: boolean
    }
  }
}

// 用户相关类型
export type UserRole = 'student' | 'parent' | 'teacher' | 'admin' | 'guest'

export interface UserInfo {
  id: string
  openid: string
  nickname: string
  avatar: string
  role: UserRole
  level?: number
  exp?: number
  createdAt: string
  updatedAt: string
}

// 围棋相关类型
export type StoneColor = 'black' | 'white' | 'empty'
export type BoardSize = 9 | 13 | 19

export interface Position {
  x: number
  y: number
}

export interface Stone {
  position: Position
  color: StoneColor
}

export interface BoardState {
  size: BoardSize
  stones: Stone[]
  currentPlayer: StoneColor
  capturedStones: {
    black: number
    white: number
  }
}

// AI分析相关类型
export interface AIAnalysis {
  id: string
  boardState: BoardState
  bestMoves: Move[]
  evaluation: number
  winRate: {
    black: number
    white: number
  }
  analysis: string
  createdAt: string
}

export interface Move {
  position: Position
  color: StoneColor
  score: number
  reason: string
}

// 评测相关类型
export interface Evaluation {
  id: string
  userId: string
  type: 'photo' | 'manual' | 'assessment'
  boardState: BoardState
  aiAnalysis: AIAnalysis
  userLevel: number
  score: number
  feedback: string
  createdAt: string
  updatedAt: string
}

export interface LevelAssessment {
  id: string
  userId: string
  questions: AssessmentQuestion[]
  answers: AssessmentAnswer[]
  result: AssessmentResult
  createdAt: string
  completedAt?: string
}

export interface AssessmentQuestion {
  id: string
  boardState: BoardState
  question: string
  options: string[]
  correctAnswer: number
  difficulty: number
  category: string
}

export interface AssessmentAnswer {
  questionId: string
  selectedOption: number
  isCorrect: boolean
  timeSpent: number
}

export interface AssessmentResult {
  totalQuestions: number
  correctAnswers: number
  accuracy: number
  estimatedLevel: number
  strengths: string[]
  weaknesses: string[]
  recommendations: string[]
}

// API响应类型
export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
  timestamp: number
}

export interface PaginationParams {
  page: number
  pageSize: number
}

export interface PaginationResult<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

// 组件Props类型
export interface GoBoardProps {
  size: BoardSize
  stones: Stone[]
  readonly?: boolean
  showCoordinates?: boolean
  onStonePlace?: (position: Position) => void
  highlightPositions?: Position[]
}

// 页面数据类型
export interface PageData {
  [key: string]: any
}

export interface PageMethods {
  [key: string]: (...args: any[]) => any
}

// 工具函数类型
export interface RequestOptions {
  url: string
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  data?: any
  header?: Record<string, string>
  timeout?: number
}

export interface UploadOptions {
  filePath: string
  name: string
  formData?: Record<string, any>
  header?: Record<string, string>
}

// 常量类型
export interface Constants {
  USER_ROLES: Record<UserRole, string>
  BOARD_SIZES: BoardSize[]
  STONE_COLORS: StoneColor[]
  API_ENDPOINTS: Record<string, string>
  STORAGE_KEYS: Record<string, string>
}

// 事件类型
export interface CustomEvent<T = any> {
  type: string
  detail: T
  currentTarget: {
    dataset: Record<string, any>
  }
}

// 存储类型
export interface StorageData {
  userInfo?: UserInfo
  token?: string
  settings?: UserSettings
  evaluationHistory?: Evaluation[]
}

export interface UserSettings {
  theme: 'light' | 'dark'
  language: 'zh' | 'en'
  notifications: {
    evaluation: boolean
    system: boolean
    social: boolean
  }
  privacy: {
    showLevel: boolean
    showHistory: boolean
    allowFriendRequest: boolean
  }
}

// WebSocket消息类型
export interface WSMessage {
  type: string
  data: any
  timestamp: number
}

export interface WSConfig {
  url: string
  protocols?: string[]
  timeout?: number
  heartbeat?: {
    interval: number
    message: string
  }
}

export {}
