// 练习引擎 - 核心逻辑处理
import { 
  Question, 
  UserAnswer, 
  PracticeSession, 
  PracticeResult, 
  PracticeSettings,
  PracticeHistory,
  DailyChallenge,
  PracticeStats,
  QuestionDifficulty
} from '../types/practice'

export class PracticeEngine {
  /**
   * 验证用户答案
   */
  static validateAnswer(question: Question, userAnswer: UserAnswer): boolean {
    if (!userAnswer.answer || !question.correctAnswers) {
      return false
    }

    const { answer } = userAnswer
    const { correctAnswers } = question

    // 根据答案类型进行验证
    if (answer.type === 'position') {
      const userPos = answer.value as { x: number, y: number, color: string }
      
      return correctAnswers.some(correct => 
        correct.x === userPos.x && 
        correct.y === userPos.y && 
        correct.color === userPos.color
      )
    }

    return false
  }

  /**
   * 计算题目分数
   */
  static calculateScore(question: Question, userAnswer: UserAnswer, timeSpent: number): number {
    if (!userAnswer.isCorrect) {
      return 0
    }

    let baseScore = question.points || 100
    
    // 时间奖励系数
    const timeLimit = question.timeLimit || 300
    const timeRatio = Math.max(0, (timeLimit - timeSpent) / timeLimit)
    const timeBonus = Math.floor(baseScore * 0.2 * timeRatio)
    
    // 难度系数
    const difficultyMultiplier = {
      'beginner': 1.0,
      'intermediate': 1.2,
      'advanced': 1.5,
      'expert': 2.0
    }[question.difficulty] || 1.0
    
    const finalScore = Math.floor((baseScore + timeBonus) * difficultyMultiplier)
    return Math.max(0, finalScore)
  }

  /**
   * 生成练习会话
   */
  static createPracticeSession(
    userId: string,
    questions: Question[],
    settings: PracticeSettings
  ): PracticeSession {
    return {
      id: `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      mode: settings.mode,
      questions,
      answers: [],
      startTime: Date.now(),
      endTime: 0,
      score: 0,
      accuracy: 0,
      status: 'in_progress',
      settings,
      currentQuestionIndex: 0,
      totalScore: 0,
      correctCount: 0,
      timeSpent: 0,
      isCompleted: false
    }
  }

  /**
   * 更新练习会话
   */
  static updateSession(session: PracticeSession, answer: UserAnswer): PracticeSession {
    const updatedSession = { ...session }
    updatedSession.answers.push(answer)
    
    // 重新计算统计信息
    const correctCount = updatedSession.answers.filter(a => a.isCorrect).length
    updatedSession.accuracy = Math.round((correctCount / updatedSession.answers.length) * 100)
    updatedSession.correctCount = correctCount
    
    // 计算总分
    updatedSession.score = updatedSession.answers.reduce((total, ans) => {
      const question = updatedSession.questions.find(q => q.id === ans.questionId)
      if (question && ans.isCorrect) {
        return total + this.calculateScore(question, ans, ans.timeSpent)
      }
      return total
    }, 0)
    updatedSession.totalScore = updatedSession.score
    
    return updatedSession
  }

  /**
   * 完成练习会话
   */
  static completeSession(session: PracticeSession): PracticeSession {
    const completedSession = { ...session }
    completedSession.endTime = Date.now()
    completedSession.status = 'completed'
    completedSession.isCompleted = true
    completedSession.timeSpent = completedSession.endTime - completedSession.startTime
    
    return completedSession
  }

  /**
   * 保存练习会话
   */
  static savePracticeSession(session: PracticeSession): void {
    try {
      // 保存到本地存储
      wx.setStorageSync(`practice_session_${session.id}`, session)
      
      // 更新练习历史
      const history = this.getRecentHistory(50)
      const newHistoryItem: PracticeHistory = {
        id: session.id,
        mode: session.mode,
        typeName: this.getModeDisplayName(session.mode),
        totalQuestions: session.questions.length,
        correctAnswers: session.correctCount,
        accuracy: session.accuracy,
        score: session.totalScore,
        timeSpent: session.timeSpent,
        createdAt: new Date(session.startTime).toISOString()
      }
      
      history.unshift(newHistoryItem)
      wx.setStorageSync('practice_history', history.slice(0, 50))
      
    } catch (error) {
      console.error('保存练习会话失败:', error)
    }
  }

  /**
   * 获取最近练习历史
   */
  static getRecentHistory(limit: number = 10): PracticeHistory[] {
    try {
      const history = wx.getStorageSync('practice_history') || []
      return history.slice(0, limit)
    } catch (error) {
      console.error('获取练习历史失败:', error)
      return []
    }
  }

  /**
   * 获取每日挑战
   */
  static getDailyChallenge(): DailyChallenge | null {
    try {
      const today = new Date().toDateString()
      const savedChallenge = wx.getStorageSync(`daily_challenge_${today}`)
      
      if (savedChallenge) {
        return savedChallenge
      }
      
      // 生成新的每日挑战
      const challenge: DailyChallenge = {
        id: `daily_${today}`,
        date: today,
        description: '完成20道混合练习题',
        current: 0,
        target: 20,
        reward: 100,
        completed: false,
        questions: []
      }
      
      wx.setStorageSync(`daily_challenge_${today}`, challenge)
      return challenge
      
    } catch (error) {
      console.error('获取每日挑战失败:', error)
      return null
    }
  }

  /**
   * 获取每日挑战题目
   */
  static getDailyChallengeQuestions(): Question[] {
    // 返回混合难度的20道题
    const { getRandomQuestions } = require('../data/questions')
    return getRandomQuestions(20, 'beginner', 'advanced')
  }

  /**
   * 获取练习统计
   */
  static getPracticeStats(): PracticeStats {
    try {
      const history = this.getRecentHistory(100)
      
      if (history.length === 0) {
        return {
          totalPractices: 0,
          totalQuestions: 0,
          averageAccuracy: 0,
          totalScore: 0,
          typeBreakdown: [],
          dailyData: [],
          streakDays: 0,
          bestScore: 0
        }
      }
      
      const totalPractices = history.length
      const totalQuestions = history.reduce((sum, h) => sum + h.totalQuestions, 0)
      const totalCorrect = history.reduce((sum, h) => sum + h.correctAnswers, 0)
      const averageAccuracy = Math.round((totalCorrect / totalQuestions) * 100)
      const totalScore = history.reduce((sum, h) => sum + h.score, 0)
      const bestScore = Math.max(...history.map(h => h.score))
      
      // 按类型统计
      const typeStats: Record<string, { total: number, correct: number, accuracy: number }> = {}
      history.forEach(h => {
        if (!typeStats[h.typeName]) {
          typeStats[h.typeName] = { total: 0, correct: 0, accuracy: 0 }
        }
        typeStats[h.typeName].total += h.totalQuestions
        typeStats[h.typeName].correct += h.correctAnswers
      })
      
      const typeBreakdown = Object.entries(typeStats).map(([type, stats]) => ({
        type,
        name: type,
        total: stats.total,
        correct: stats.correct,
        accuracy: Math.round((stats.correct / stats.total) * 100)
      }))
      
      // 最近7天数据
      const dailyData = this.getDailyData(history, 7)
      
      // 连续练习天数
      const streakDays = this.calculateStreakDays(history)
      
      return {
        totalPractices,
        totalQuestions,
        averageAccuracy,
        totalScore,
        typeBreakdown,
        dailyData,
        streakDays,
        bestScore
      }
      
    } catch (error) {
      console.error('获取练习统计失败:', error)
      return {
        totalPractices: 0,
        totalQuestions: 0,
        averageAccuracy: 0,
        totalScore: 0,
        typeBreakdown: [],
        dailyData: [],
        streakDays: 0,
        bestScore: 0
      }
    }
  }

  /**
   * 获取分类完成数量
   */
  static getCompletedCount(categoryId: string): number {
    try {
      const completed = wx.getStorageSync(`completed_${categoryId}`) || 0
      return completed
    } catch (error) {
      return 0
    }
  }

  /**
   * 获取分类准确率
   */
  static getCategoryAccuracy(categoryId: string): number {
    try {
      const accuracy = wx.getStorageSync(`accuracy_${categoryId}`) || 0
      return accuracy
    } catch (error) {
      return 0
    }
  }

  /**
   * 获取等级进度
   */
  static getLevelProgress(levelId: string): number {
    try {
      const progress = wx.getStorageSync(`level_progress_${levelId}`) || 0
      return progress
    } catch (error) {
      return 0
    }
  }

  /**
   * 检查等级是否锁定
   */
  static isLevelLocked(levelId: string): boolean {
    // 简单的解锁逻辑
    if (levelId === 'beginner_1' || levelId === 'beginner_2') {
      return false
    }
    
    if (levelId === 'intermediate_1') {
      return this.getLevelProgress('beginner_2') < 80
    }
    
    if (levelId === 'advanced_1') {
      return this.getLevelProgress('intermediate_1') < 80
    }
    
    return true
  }

  /**
   * 获取练习结果分析
   */
  static analyzePracticeResult(session: PracticeSession): PracticeResult {
    const { questions, answers } = session
    const correctAnswers = answers.filter(a => a.isCorrect)
    const totalTime = answers.reduce((sum, a) => sum + a.timeSpent, 0)
    
    // 按分类统计
    const categoryStats: Record<string, { correct: number, total: number, accuracy: number }> = {}
    
    questions.forEach(question => {
      const answer = answers.find(a => a.questionId === question.id)
      if (answer) {
        if (!categoryStats[question.category]) {
          categoryStats[question.category] = { correct: 0, total: 0, accuracy: 0 }
        }
        
        categoryStats[question.category].total++
        if (answer.isCorrect) {
          categoryStats[question.category].correct++
        }
      }
    })
    
    // 计算各分类准确率
    Object.keys(categoryStats).forEach(category => {
      const stats = categoryStats[category]
      stats.accuracy = Math.round((stats.correct / stats.total) * 100)
    })
    
    // 按难度统计
    const difficultyStats: Record<QuestionDifficulty, { correct: number, total: number, accuracy: number }> = {
      beginner: { correct: 0, total: 0, accuracy: 0 },
      intermediate: { correct: 0, total: 0, accuracy: 0 },
      advanced: { correct: 0, total: 0, accuracy: 0 },
      expert: { correct: 0, total: 0, accuracy: 0 }
    }
    
    questions.forEach(question => {
      const answer = answers.find(a => a.questionId === question.id)
      if (answer) {
        difficultyStats[question.difficulty].total++
        if (answer.isCorrect) {
          difficultyStats[question.difficulty].correct++
        }
      }
    })
    
    // 计算各难度准确率
    Object.keys(difficultyStats).forEach(difficulty => {
      const stats = difficultyStats[difficulty as QuestionDifficulty]
      if (stats.total > 0) {
        stats.accuracy = Math.round((stats.correct / stats.total) * 100)
      }
    })
    
    return {
      sessionId: session.id,
      totalQuestions: questions.length,
      correctAnswers: correctAnswers.length,
      accuracy: session.accuracy,
      totalScore: session.score,
      totalTime,
      averageTime: Math.round(totalTime / questions.length),
      categoryBreakdown: categoryStats,
      difficultyBreakdown: difficultyStats,
      recommendations: this.generateRecommendations(session),
      createdAt: Date.now()
    }
  }

  // 私有辅助方法
  private static getModeDisplayName(mode: string): string {
    const modeNames = {
      'category': '分类练习',
      'level': '等级练习',
      'random': '随机练习',
      'challenge': '每日挑战'
    }
    return modeNames[mode as keyof typeof modeNames] || mode
  }

  private static getDailyData(history: PracticeHistory[], days: number) {
    const dailyMap: Record<string, { count: number, accuracy: number, score: number }> = {}
    
    history.forEach(h => {
      const date = new Date(h.createdAt).toDateString()
      if (!dailyMap[date]) {
        dailyMap[date] = { count: 0, accuracy: 0, score: 0 }
      }
      dailyMap[date].count += h.totalQuestions
      dailyMap[date].accuracy = (dailyMap[date].accuracy + h.accuracy) / 2
      dailyMap[date].score += h.score
    })
    
    const result = []
    for (let i = 0; i < days; i++) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const dateStr = date.toDateString()
      
      result.unshift({
        date: dateStr,
        count: dailyMap[dateStr]?.count || 0,
        accuracy: Math.round(dailyMap[dateStr]?.accuracy || 0),
        score: dailyMap[dateStr]?.score || 0
      })
    }
    
    return result
  }

  private static calculateStreakDays(history: PracticeHistory[]): number {
    if (history.length === 0) return 0
    
    const dates = [...new Set(history.map(h => new Date(h.createdAt).toDateString()))]
    dates.sort((a, b) => new Date(b).getTime() - new Date(a).getTime())
    
    let streak = 0
    const today = new Date().toDateString()
    
    for (let i = 0; i < dates.length; i++) {
      const expectedDate = new Date()
      expectedDate.setDate(expectedDate.getDate() - i)
      
      if (dates[i] === expectedDate.toDateString()) {
        streak++
      } else {
        break
      }
    }
    
    return streak
  }

  /**
   * 生成学习建议
   */
  private static generateRecommendations(session: PracticeSession): string[] {
    const recommendations: string[] = []
    const { questions, answers } = session
    
    // 分析错误题目
    const incorrectAnswers = answers.filter(a => !a.isCorrect)
    const errorRate = incorrectAnswers.length / answers.length
    
    if (errorRate > 0.5) {
      recommendations.push('建议加强基础练习，从简单题目开始')
    }
    
    // 分析时间使用
    const averageTime = answers.reduce((sum, a) => sum + a.timeSpent, 0) / answers.length
    const timeLimit = questions[0]?.timeLimit || 300
    
    if (averageTime > timeLimit * 0.8) {
      recommendations.push('建议提高解题速度，多做类似题目')
    }
    
    // 分析分类表现
    const categoryPerformance: Record<string, number> = {}
    questions.forEach(question => {
      const answer = answers.find(a => a.questionId === question.id)
      if (answer) {
        if (!categoryPerformance[question.category]) {
          categoryPerformance[question.category] = 0
        }
        if (answer.isCorrect) {
          categoryPerformance[question.category]++
        }
      }
    })
    
    // 找出表现较差的分类
    const weakCategories = Object.entries(categoryPerformance)
      .filter(([_, correct]) => correct < 2)
      .map(([category, _]) => category)
    
    if (weakCategories.length > 0) {
      const categoryNames = {
        'life_death': '死活题',
        'tesuji': '手筋题',
        'joseki': '定式题',
        'endgame': '官子题',
        'opening': '布局题',
        'capture': '吃子题'
      }
      
      weakCategories.forEach(category => {
        const name = categoryNames[category as keyof typeof categoryNames] || category
        recommendations.push(`建议加强${name}的练习`)
      })
    }
    
    return recommendations
  }
}

// 单例模式
export const practiceEngine = new PracticeEngine()