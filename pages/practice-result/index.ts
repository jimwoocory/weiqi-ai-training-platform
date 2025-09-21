// 练习结果页面
import { PracticeSession, UserAnswer } from '../../types/practice'

interface ResultPageData {
  session: PracticeSession | null
  score: number
  accuracy: number
  totalQuestions: number
  correctAnswers: number
  incorrectAnswers: number
  averageTime: number

  // 详细统计
  stats: {
    byDifficulty: {
      beginner: { correct: number; total: number }
      intermediate: { correct: number; total: number }
      advanced: { correct: number; total: number }
      expert: { correct: number; total: number }
    }
    byType: {
      life_death: { correct: number; total: number }
      tesuji: { correct: number; total: number }
      joseki: { correct: number; total: number }
      endgame: { correct: number; total: number }
    }
    timeDistribution: number[]
  }

  // UI状态
  showDetails: boolean
  isLoading: boolean

  // 成就和评价
  achievements: string[]
  evaluation: {
    level: 'excellent' | 'good' | 'average' | 'needs_improvement'
    message: string
    suggestions: string[]
  }
}

Page({
  data: {
    session: null,
    score: 0,
    accuracy: 0,
    totalQuestions: 0,
    correctAnswers: 0,
    incorrectAnswers: 0,
    averageTime: 0,

    stats: {
      byDifficulty: {
        beginner: { correct: 0, total: 0 },
        intermediate: { correct: 0, total: 0 },
        advanced: { correct: 0, total: 0 },
        expert: { correct: 0, total: 0 }
      },
      byType: {
        life_death: { correct: 0, total: 0 },
        tesuji: { correct: 0, total: 0 },
        joseki: { correct: 0, total: 0 },
        endgame: { correct: 0, total: 0 }
      },
      timeDistribution: []
    },

    showDetails: false,
    isLoading: true,

    achievements: [],
    evaluation: {
      level: 'average' as const,
      message: '',
      suggestions: []
    }
  } as ResultPageData,

  async onLoad(options: any) {
    console.log('结果页面加载:', options)

    try {
      await this.loadResultData(options)
    } catch (error) {
      console.error('加载结果数据失败:', error)
      wx.showToast({
        title: '加载失败',
        icon: 'error'
      })
    }
  },

  /**
   * 加载结果数据
   */
  async loadResultData(options: any) {
    wx.showLoading({ title: '计算结果...' })

    try {
      // 从参数或存储中获取练习会话数据
      let session: PracticeSession | null = null

      if (options.sessionId) {
        session = wx.getStorageSync(`practice_session_${options.sessionId}`)
      }

      if (!session) {
        // 如果没有会话数据，使用传入的参数创建模拟数据
        session = this.createMockSession(options)
      }

      // 计算统计数据
      const stats = this.calculateDetailedStats(session)
      const achievements = this.calculateAchievements(session, stats)
      const evaluation = this.generateEvaluation(session, stats)

      this.setData({
        session,
        score: session.score,
        accuracy: session.accuracy,
        totalQuestions: session.questions.length,
        correctAnswers: session.answers.filter(a => a.isCorrect).length,
        incorrectAnswers: session.answers.filter(a => !a.isCorrect).length,
        averageTime: this.calculateAverageTime(session.answers),
        stats,
        achievements,
        evaluation,
        isLoading: false
      })

      wx.hideLoading()

      // 显示结果动画
      this.showResultAnimation()

    } catch (error) {
      wx.hideLoading()
      throw error
    }
  },

  /**
   * 创建模拟会话数据
   */
  createMockSession(options: any): PracticeSession {
    const score = parseInt(options.score) || 0
    const accuracy = parseInt(options.accuracy) || 0

    return {
      id: 'mock_session',
      userId: 'current_user',
      mode: 'category',
      questions: [], // 简化处理
      answers: [],
      startTime: Date.now(),
      endTime: Date.now(),
      currentQuestionIndex: 0,
      totalScore: score,
      correctCount: Math.round((accuracy / 100) * 10),
      timeSpent: 0,
      isCompleted: true,
      score,
      accuracy,
      status: 'completed',
      settings: {
        mode: 'category',
        count: 10,
        timeLimit: 300
      }
    }
  },

  /**
   * 计算详细统计
   */
  calculateDetailedStats(session: PracticeSession) {
    const stats = {
      byDifficulty: {
        beginner: { correct: 0, total: 0 },
        intermediate: { correct: 0, total: 0 },
        advanced: { correct: 0, total: 0 },
        expert: { correct: 0, total: 0 }
      },
      byType: {
        life_death: { correct: 0, total: 0 },
        tesuji: { correct: 0, total: 0 },
        joseki: { correct: 0, total: 0 },
        endgame: { correct: 0, total: 0 }
      },
      timeDistribution: [] as number[]
    }

    session.questions.forEach((question, index) => {
      const answer = session.answers[index]

      // 按难度统计
      if (stats.byDifficulty[question.difficulty]) {
        stats.byDifficulty[question.difficulty].total++
        if (answer && answer.isCorrect) {
          stats.byDifficulty[question.difficulty].correct++
        }
      }

      // 按类型统计
      if (stats.byType[question.type]) {
        stats.byType[question.type].total++
        if (answer && answer.isCorrect) {
          stats.byType[question.type].correct++
        }
      }

      // 时间分布
      if (answer) {
        stats.timeDistribution.push(answer.timeSpent)
      }
    })

    return stats
  },

  /**
   * 计算平均用时
   */
  calculateAverageTime(answers: UserAnswer[]): number {
    if (answers.length === 0) return 0

    const totalTime = answers.reduce((sum, answer) => sum + answer.timeSpent, 0)
    return Math.round(totalTime / answers.length)
  },

  /**
   * 计算成就
   */
  calculateAchievements(session: PracticeSession, stats: any): string[] {
    const achievements: string[] = []

    // 准确率成就
    if (session.accuracy >= 90) {
      achievements.push('🎯 神准射手')
    } else if (session.accuracy >= 80) {
      achievements.push('🎯 百发百中')
    } else if (session.accuracy >= 70) {
      achievements.push('🎯 稳定发挥')
    }

    // 速度成就
    const avgTime = this.calculateAverageTime(session.answers)
    if (avgTime < 30) {
      achievements.push('⚡ 闪电思维')
    } else if (avgTime < 60) {
      achievements.push('⚡ 快速反应')
    }

    // 完成度成就
    if (session.answers.length === session.questions.length) {
      achievements.push('✅ 坚持到底')
    }

    // 连续正确成就
    let maxStreak = 0
    let currentStreak = 0
    session.answers.forEach(answer => {
      if (answer.isCorrect) {
        currentStreak++
        maxStreak = Math.max(maxStreak, currentStreak)
      } else {
        currentStreak = 0
      }
    })

    if (maxStreak >= 5) {
      achievements.push('🔥 连击高手')
    }

    return achievements
  },

  /**
   * 生成评价
   */
  generateEvaluation(session: PracticeSession, stats: any) {
    let level: 'excellent' | 'good' | 'average' | 'needs_improvement'
    let message: string
    const suggestions: string[] = []

    if (session.accuracy >= 85) {
      level = 'excellent'
      message = '表现优秀！你的围棋基础非常扎实。'
      suggestions.push('可以尝试更高难度的题目')
      suggestions.push('考虑学习更复杂的定式和手筋')
    } else if (session.accuracy >= 70) {
      level = 'good'
      message = '表现良好！继续保持这个水平。'
      suggestions.push('多练习错误的题型')
      suggestions.push('注意提高答题速度')
    } else if (session.accuracy >= 50) {
      level = 'average'
      message = '表现一般，还有提升空间。'
      suggestions.push('建议从基础题目开始练习')
      suggestions.push('多看围棋教学视频')
      suggestions.push('加强死活题的训练')
    } else {
      level = 'needs_improvement'
      message = '需要加强基础训练。'
      suggestions.push('建议系统学习围棋基础知识')
      suggestions.push('多做简单的死活题')
      suggestions.push('可以寻求老师指导')
    }

    return { level, message, suggestions }
  },

  /**
   * 显示结果动画
   */
  showResultAnimation() {
    // 这里可以添加一些动画效果
    wx.showToast({
      title: '计算完成！',
      icon: 'success',
      duration: 1000
    })
  },

  /**
   * 切换详细信息显示
   */
  toggleDetails() {
    this.setData({
      showDetails: !this.data.showDetails
    })
  },

  /**
   * 再来一次
   */
  playAgain() {
    const { session } = this.data
    if (!session) return

    const settings = session.settings
    const url = `/pages/practice-questions/index?mode=${settings.mode}&categoryId=${settings.categoryId}&levelId=${settings.levelId}&count=${settings.count}`

    wx.redirectTo({ url })
  },

  /**
   * 返回练习首页
   */
  backToPractice() {
    wx.redirectTo({
      url: '/pages/practice/index'
    })
  },

  /**
   * 查看错题
   */
  viewWrongAnswers() {
    const { session } = this.data
    if (!session) return

    const wrongAnswers = session.answers
      .map((answer, index) => ({ answer, question: session.questions[index], index }))
      .filter(item => !item.answer.isCorrect)

    if (wrongAnswers.length === 0) {
      wx.showToast({
        title: '没有错题！',
        icon: 'success'
      })
      return
    }

    // 这里可以跳转到错题回顾页面
    wx.navigateTo({
      url: `/pages/wrong-answers/index?sessionId=${session.id}`
    })
  },

  /**
   * 分享结果
   */
  shareResult() {
    const { score, accuracy, totalQuestions } = this.data

    return {
      title: `我在棋迹成长中心答对了${Math.round(accuracy)}%的题目！`,
      path: '/pages/practice/index',
      imageUrl: '/images/share-practice.png'
    }
  },

  /**
   * 保存到相册
   */
  saveToAlbum() {
    wx.showToast({
      title: '功能开发中',
      icon: 'none'
    })
  },

  /**
   * 格式化时间
   */
  formatTime(seconds: number): string {
    if (seconds < 60) {
      return `${seconds}秒`
    } else {
      const minutes = Math.floor(seconds / 60)
      const remainingSeconds = seconds % 60
      return `${minutes}分${remainingSeconds}秒`
    }
  },

  /**
   * 获取难度标签
   */
  getDifficultyLabel(difficulty: string): string {
    const labels: Record<string, string> = {
      beginner: '初级',
      intermediate: '中级',
      advanced: '高级',
      expert: '专家级'
    }
    return labels[difficulty] || difficulty
  },

  /**
   * 获取题型标签
   */
  getTypeLabel(type: string): string {
    const labels: Record<string, string> = {
      life_death: '死活题',
      tesuji: '手筋题',
      joseki: '定式题',
      endgame: '官子题'
    }
    return labels[type] || type
  },

  /**
   * 计算准确率百分比
   */
  calculateAccuracyPercentage(correct: number, total: number): number {
    return total > 0 ? Math.round((correct / total) * 100) : 0
  }
})
