// 练习相关类型定义

export interface Question {
  id: string
  category: string
  type?: QuestionType
  title: string
  description: string
  difficulty: QuestionDifficulty
  boardSize?: number
  boardState?: BoardPosition[][]
  initialPosition?: number[][]
  correctAnswers: PositionAnswer[]
  correctAnswer?: Answer
  options?: Answer[]
  hints?: string[]
  explanation: string
  points: number
  timeLimit: number
  tags: string[]
  createdAt?: string
  updatedAt?: string
}

export interface Answer {
  type: 'position' | 'sequence' | 'choice'
  value: any
  description?: string
}

export interface PositionAnswer {
  x: number
  y: number
  color: 'black' | 'white'
}

export interface SequenceAnswer {
  moves: PositionAnswer[]
}

export interface ChoiceAnswer {
  optionId: string
  text: string
}

export type QuestionType =
  | 'life_death'      // 死活题
  | 'tesuji'          // 手筋题
  | 'joseki'          // 定式题
  | 'endgame'         // 官子题
  | 'opening'         // 布局题
  | 'middle_game'     // 中盘题
  | 'capture'         // 吃子题
  | 'connection'      // 连接题

export type QuestionDifficulty =
  | 'beginner'        // 初级
  | 'intermediate'    // 中级
  | 'advanced'        // 高级
  | 'expert'          // 专家级

export interface QuestionCategory {
  id: string
  name: string
  description: string
  icon: string
  color: string
  questionCount: number
  totalCount?: number
  completedCount?: number
  accuracy?: number
  newCount?: number
  progress?: number
  difficulty: QuestionDifficulty[]
}

export interface PracticeLevel {
  id: string
  name: string
  description: string
  icon: string
  stars: number
  locked: boolean
  progress: number
  requirement?: string
}

export interface PracticeSession {
  id: string
  userId?: string
  mode: PracticeMode
  questions: Question[]
  answers: UserAnswer[]
  startTime: number
  endTime?: number
  currentQuestionIndex: number
  totalScore: number
  correctCount: number
  timeSpent: number
  isCompleted: boolean
  score?: number
  accuracy?: number
  status?: 'in_progress' | 'completed' | 'abandoned'
  settings?: PracticeSettings
}

export interface UserAnswer {
  questionId: string
  userMoves?: PositionAnswer[]
  answer?: Answer
  isCorrect: boolean
  score?: number
  timeSpent: number
  hintsUsed?: number
  attempts?: number
  submittedAt: number
}

export interface PracticeResult {
  sessionId: string
  totalQuestions: number
  correctAnswers: number
  accuracy: number
  totalScore: number
  totalTime: number
  averageTime: number
  categoryBreakdown: Record<string, { correct: number, total: number, accuracy: number }>
  difficultyBreakdown: Record<QuestionDifficulty, { correct: number, total: number, accuracy: number }>
  recommendations: string[]
  createdAt: number
}

export type PracticeMode = 'category' | 'level' | 'random' | 'challenge'

export interface PracticeSettings {
  mode: PracticeMode
  categoryId?: string
  levelId?: string
  count?: number
  minDifficulty?: QuestionDifficulty
  maxDifficulty?: QuestionDifficulty
  selectedTypes?: QuestionType[]
  timeLimit?: number
  showHints?: boolean
}

export interface PracticeStats {
  totalPractices: number
  totalQuestions: number
  averageAccuracy: number
  totalScore: number
  typeBreakdown: TypeStats[]
  dailyData: DailyStats[]
  streakDays: number
  bestScore: number
}

export interface TypeStats {
  type: string
  name: string
  total: number
  correct: number
  accuracy: number
}

export interface DailyStats {
  date: string
  count: number
  accuracy: number
  score: number
}

export interface DailyChallenge {
  id: string
  date: string
  description: string
  current: number
  target: number
  reward: number
  completed: boolean
  questions: Question[]
}

export interface PracticeHistory {
  id: string
  mode: PracticeMode
  typeName: string
  totalQuestions: number
  correctAnswers: number
  accuracy: number
  score: number
  timeSpent: number
  createdAt: string
}

// 棋盘相关
export interface BoardPosition {
  x: number
  y: number
  state: 'empty' | 'black' | 'white'
  marked?: boolean
  hint?: boolean
  confidence?: number
  confidenceText?: string
}

export interface BoardState {
  size: number
  positions: BoardPosition[][]
  currentPlayer: 'black' | 'white'
  moveHistory: Move[]
  capturedStones: {
    black: number
    white: number
  }
}

export interface Move {
  x: number
  y: number
  color: 'black' | 'white'
  moveNumber: number
  timestamp: string
}

// API 响应类型
export interface PracticeResponse<T> {
  code: number
  message: string
  data: T
}

export interface PaginatedResponse<T> {
  list: T[]
  total: number
  page: number
  limit: number
  hasMore: boolean
}