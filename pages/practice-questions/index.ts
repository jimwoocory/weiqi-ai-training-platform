// 做题页面 - 核心做题功能
import {
  Question,
  PracticeSession,
  UserAnswer,
  BoardState,
  Move,
  BoardPosition,
  Answer,
  PositionAnswer,
  QuestionDifficulty
} from '../../types/practice'
import { getQuestionsByCategory, getQuestionsByDifficulty, getRandomQuestions, SAMPLE_QUESTIONS } from '../../data/questions'
import { PracticeEngine } from '../../utils/practice-engine'

interface QuestionPageData {
  // 练习会话信息
  session: PracticeSession | null
  currentQuestionIndex: number
  currentQuestion: Question | null

  // 棋盘状态
  boardState: BoardState

  // 答题状态
  userAnswer: Answer | null
  selectedPositions: BoardPosition[]
  isAnswered: boolean
  showExplanation: boolean

  // UI状态
  isLoading: boolean
  showHint: boolean
  timeRemaining: number
  timeRemainingText: string

  // 进度信息
  progress: {
    current: number
    total: number
    percentage: number
  }

  // 结果统计
  stats: {
    correct: number
    incorrect: number
    accuracy: number
    accuracyText: string
  }
}

Page({
  data: {
    session: null,
    currentQuestionIndex: 0,
    currentQuestion: null,

    boardState: {
      size: 19,
      positions: [],
      currentPlayer: 'black',
      moveHistory: [],
      capturedStones: { black: 0, white: 0 }
    },

    userAnswer: null,
    selectedPositions: [],
    isAnswered: false,
    showExplanation: false,

    isLoading: true,
    showHint: false,
    timeRemaining: 0,
    timeRemainingText: '00:00',

    progress: {
      current: 0,
      total: 0,
      percentage: 0
    },

    stats: {
      correct: 0,
      incorrect: 0,
      accuracy: 0,
      accuracyText: '0%'
    }
  } as QuestionPageData,

  // 定时器
  timer: null as any,
  startTime: 0,

  async onLoad(options: any) {
    console.log('做题页面加载:', options)

    try {
      await this.initializePractice(options)
    } catch (error) {
      console.error('初始化练习失败:', error)
      wx.showToast({
        title: '加载失败',
        icon: 'error'
      })
    }
  },

  onUnload() {
    // 清理定时器
    if (this.timer) {
      clearInterval(this.timer)
    }
  },

  /**
   * 初始化练习
   */
  async initializePractice(options: any) {
    wx.showLoading({ title: '加载题目...' })

    try {
      // 根据参数生成练习会话
      const session = await this.createPracticeSession(options)

      this.setData({
        session,
        progress: {
          current: 1,
          total: session.questions.length,
          percentage: 0
        }
      })

      // 加载第一题
      await this.loadQuestion(0)

      // 开始计时
      this.startTimer()

      wx.hideLoading()

    } catch (error) {
      wx.hideLoading()
      throw error
    }
  },

  /**
   * 创建练习会话
   */
  async createPracticeSession(options: any): Promise<PracticeSession> {
    // 使用真实的题目数据
    const questions = await this.generateQuestions(options)

    const session: PracticeSession = {
      id: 'session_' + Date.now(),
      userId: 'current_user',
      mode: options.mode || 'category',
      questions,
      answers: [],
      startTime: Date.now(),
      endTime: 0,
      score: 0,
      accuracy: 0,
      status: 'in_progress',
      settings: {
        mode: options.mode || 'category',
        categoryId: options.categoryId,
        levelId: options.levelId,
        count: parseInt(options.count) || questions.length,
        timeLimit: 300 // 5分钟每题
      },
      currentQuestionIndex: 0,
      totalScore: 0,
      correctCount: 0,
      timeSpent: 0,
      isCompleted: false
    }

    return session
  },

  /**
   * 生成题目
   */
  async generateQuestions(options: any): Promise<Question[]> {
    let questions: Question[] = []

    try {
      if (options.mode === 'category' && options.categoryId) {
        // 按分类获取题目
        questions = getQuestionsByCategory(options.categoryId)
      } else if (options.mode === 'level' && options.levelId) {
        // 按等级获取题目
        const difficulty = this.levelToDifficulty(options.levelId)
        questions = getQuestionsByDifficulty(difficulty)
      } else if (options.mode === 'random') {
        // 随机题目
        const count = parseInt(options.count) || 20
        const minDifficulty = options.minDifficulty as QuestionDifficulty || 'beginner'
        const maxDifficulty = options.maxDifficulty as QuestionDifficulty || 'advanced'
        const types = options.types ? options.types.split(',') : []
        
        questions = getRandomQuestions(count, minDifficulty, maxDifficulty, types)
      } else if (options.mode === 'challenge') {
        // 每日挑战
        questions = PracticeEngine.getDailyChallengeQuestions()
      } else {
        // 默认使用示例题目
        questions = SAMPLE_QUESTIONS.slice(0, 10)
      }

      // 限制题目数量
      const maxCount = parseInt(options.count) || questions.length
      return questions.slice(0, maxCount)

    } catch (error) {
      console.error('生成题目失败:', error)
      // 返回示例题目作为备选
      return SAMPLE_QUESTIONS.slice(0, 5)
    }
  },

  /**
   * 等级转换为难度
   */
  levelToDifficulty(levelId: string): QuestionDifficulty {
    if (levelId.includes('beginner')) return 'beginner'
    if (levelId.includes('intermediate')) return 'intermediate'
    if (levelId.includes('advanced')) return 'advanced'
    return 'expert'
  },

  /**
   * 加载题目
   */
  async loadQuestion(index: number) {
    const { session } = this.data
    if (!session || index >= session.questions.length) return

    const question = session.questions[index]

    // 初始化棋盘状态
    const boardState: BoardState = {
      size: question.boardSize || 19,
      positions: question.boardState || this.generateEmptyBoard(question.boardSize || 19),
      currentPlayer: 'black',
      moveHistory: [],
      capturedStones: { black: 0, white: 0 }
    }

    this.setData({
      currentQuestionIndex: index,
      currentQuestion: question,
      boardState,
      userAnswer: null,
      selectedPositions: [],
      isAnswered: false,
      showExplanation: false,
      showHint: false,
      timeRemaining: question.timeLimit || 300,
      timeRemainingText: this.formatTime(question.timeLimit || 300),
      progress: {
        current: index + 1,
        total: session.questions.length,
        percentage: Math.round(((index + 1) / session.questions.length) * 100)
      }
    })

    // 重置计时
    this.startTime = Date.now()
  },

  /**
   * 生成空棋盘
   */
  generateEmptyBoard(size: number): BoardPosition[][] {
    const board: BoardPosition[][] = []

    for (let i = 0; i < size; i++) {
      board[i] = []
      for (let j = 0; j < size; j++) {
        board[i][j] = {
          x: j,
          y: i,
          state: 'empty'
        }
      }
    }

    return board
  },

  /**
   * 开始计时
   */
  startTimer() {
    if (this.timer) {
      clearInterval(this.timer)
    }

    const timeLimit = this.data.currentQuestion?.timeLimit || 300
    this.setData({ 
      timeRemaining: timeLimit,
      timeRemainingText: this.formatTime(timeLimit)
    })

    this.timer = setInterval(() => {
      const remaining = this.data.timeRemaining - 1

      if (remaining <= 0) {
        clearInterval(this.timer)
        this.timeUp()
      } else {
        this.setData({ 
          timeRemaining: remaining,
          timeRemainingText: this.formatTime(remaining)
        })
      }
    }, 1000)
  },

  /**
   * 时间到
   */
  timeUp() {
    if (!this.data.isAnswered) {
      wx.showToast({
        title: '时间到！',
        icon: 'none'
      })

      // 自动提交空答案
      this.submitAnswer()
    }
  },

  /**
   * 棋盘点击事件
   */
  onBoardTap(e: any) {
    if (this.data.isAnswered) return

    const { x, y } = e.detail
    const { currentQuestion, boardState } = this.data

    if (!currentQuestion) return

    // 检查位置是否可以落子
    if (boardState.positions[y] && boardState.positions[y][x] && boardState.positions[y][x].state !== 'empty') {
      wx.showToast({
        title: '此位置已有棋子',
        icon: 'none'
      })
      return
    }

    // 处理位置答案
    this.handlePositionAnswer(x, y)
  },

  /**
   * 处理位置答案
   */
  handlePositionAnswer(x: number, y: number) {
    const { currentQuestion, boardState } = this.data
    if (!currentQuestion) return

    // 在棋盘上标记选择的位置
    const newPositions = boardState.positions.map(row =>
      row.map(pos => ({
        ...pos,
        marked: pos.x === x && pos.y === y
      }))
    )

    const userAnswer: Answer = {
      type: 'position',
      value: { x, y, color: boardState.currentPlayer }
    }

    this.setData({
      'boardState.positions': newPositions,
      userAnswer,
      selectedPositions: [{ x, y, state: 'empty', marked: true }]
    })
  },

  /**
   * 提交答案
   */
  async submitAnswer() {
    const { currentQuestion, userAnswer, session } = this.data
    if (!currentQuestion || !session) return

    const timeSpent = Math.round((Date.now() - this.startTime) / 1000)

    // 使用练习引擎验证答案
    const userAnswerObj: UserAnswer = {
      questionId: currentQuestion.id,
      answer: userAnswer || { type: 'position', value: null },
      isCorrect: false,
      timeSpent,
      attempts: 1,
      submittedAt: Date.now()
    }

    const isCorrect = PracticeEngine.validateAnswer(currentQuestion, userAnswerObj)
    userAnswerObj.isCorrect = isCorrect

    // 计算分数
    const score = PracticeEngine.calculateScore(currentQuestion, userAnswerObj, timeSpent)

    // 更新会话数据
    session.answers.push(userAnswerObj)
    session.totalScore += score
    if (isCorrect) {
      session.correctCount += 1
    }

    // 更新统计
    const stats = this.calculateStats(session.answers)

    this.setData({
      isAnswered: true,
      showExplanation: true,
      stats,
      session
    })

    // 停止计时
    if (this.timer) {
      clearInterval(this.timer)
    }

    // 显示结果
    wx.showToast({
      title: isCorrect ? '回答正确！' : '回答错误',
      icon: isCorrect ? 'success' : 'error'
    })
  },

  /**
   * 计算统计信息
   */
  calculateStats(answers: UserAnswer[]) {
    const correct = answers.filter(a => a.isCorrect).length
    const incorrect = answers.length - correct
    const accuracy = answers.length > 0 ? Math.round((correct / answers.length) * 100) : 0

    return { 
      correct, 
      incorrect, 
      accuracy,
      accuracyText: `${accuracy}%`
    }
  },

  /**
   * 下一题
   */
  nextQuestion() {
    const { currentQuestionIndex, session } = this.data
    if (!session) return

    if (currentQuestionIndex < session.questions.length - 1) {
      this.loadQuestion(currentQuestionIndex + 1)
      this.startTimer()
    } else {
      this.completePractice()
    }
  },

  /**
   * 完成练习
   */
  async completePractice() {
    const { session } = this.data
    if (!session) return

    // 计算最终分数
    const finalStats = this.calculateStats(session.answers)

    session.endTime = new Date().toISOString()
    session.accuracy = finalStats.accuracy
    session.status = 'completed'
    session.isCompleted = true
    session.timeSpent = Math.round((Date.now() - new Date(session.startTime).getTime()) / 1000)

    // 保存练习记录
    await this.savePracticeRecord(session)

    // 跳转到结果页面
    wx.redirectTo({
      url: `/pages/practice-result/index?sessionId=${session.id}&score=${session.totalScore}&accuracy=${finalStats.accuracy}`
    })
  },

  /**
   * 保存练习记录
   */
  async savePracticeRecord(session: PracticeSession) {
    try {
      // 使用练习引擎保存记录
      PracticeEngine.savePracticeSession(session)
      console.log('练习记录已保存:', session)
    } catch (error) {
      console.error('保存练习记录失败:', error)
    }
  },

  /**
   * 显示提示
   */
  showHint() {
    const { currentQuestion } = this.data
    if (this.data.showHint || !currentQuestion) return

    this.setData({ showHint: true })

    if (currentQuestion.hints && currentQuestion.hints.length > 0) {
      wx.showModal({
        title: '提示',
        content: currentQuestion.hints[0],
        showCancel: false
      })
    } else {
      wx.showToast({
        title: '暂无提示',
        icon: 'none'
      })
    }
  },

  /**
   * 跳过题目
   */
  skipQuestion() {
    wx.showModal({
      title: '确认跳过',
      content: '跳过此题将不得分，确定要跳过吗？',
      success: (res) => {
        if (res.confirm) {
          this.submitAnswer() // 提交空答案
        }
      }
    })
  },

  /**
   * 退出练习
   */
  exitPractice() {
    wx.showModal({
      title: '确认退出',
      content: '退出练习将丢失当前进度，确定要退出吗？',
      success: (res) => {
        if (res.confirm) {
          wx.navigateBack()
        }
      }
    })
  },

  /**
   * 格式化时间
   */
  formatTime(seconds: number): string {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`
  }
})