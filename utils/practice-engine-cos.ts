// 基于 COS 的练习引擎
import { PracticeCOSStorage, PracticeSession, PracticeProgress } from './practice-cos-storage'
import { QUESTION_CATEGORIES, getAllQuestions } from '../data/questions'
import { Question, QuestionDifficulty, PositionAnswer } from '../types/practice'

export interface PracticeEngineConfig {
  userId: string
  enableCOSSync: boolean
  autoSyncInterval: number // 自动同步间隔（毫秒）
  maxLocalSessions: number // 最大本地会话数
}

export interface PracticeSessionResult {
  session: PracticeSession
  progress: PracticeProgress
  achievements: string[]
  levelUp: boolean
  newBestScore: boolean
}

export class PracticeEngineCOS {
  private config: PracticeEngineConfig
  private currentSession: PracticeSession | null = null
  private syncTimer: number | null = null

  constructor(config: PracticeEngineConfig) {
    this.config = config
    this.initAutoSync()
  }

  /**
   * 开始新的练习会话
   */
  async startPracticeSession(categoryId: string): Promise<PracticeSession> {
    try {
      console.log('开始新的练习会话:', categoryId)

      // 获取该分类的题目
      const allQuestions = getAllQuestions()
      const categoryQuestions = allQuestions.filter(q => q.category === categoryId)

      if (categoryQuestions.length === 0) {
        throw new Error(`分类 ${categoryId} 没有可用题目`)
      }

      // 随机选择一个题目
      const randomIndex = Math.floor(Math.random() * categoryQuestions.length)
      const selectedQuestion = categoryQuestions[randomIndex]

      // 创建新会话
      const session: PracticeSession = {
        id: this.generateSessionId(),
        userId: this.config.userId,
        categoryId,
        questionId: selectedQuestion.id,
        startTime: Date.now(),
        answers: [],
        score: 0,
        status: 'active',
        metadata: {
          difficulty: selectedQuestion.difficulty,
          totalQuestions: 1,
          correctCount: 0,
          averageTime: 0
        }
      }

      this.currentSession = session

      // 保存到存储
      if (this.config.enableCOSSync) {
        await PracticeCOSStorage.savePracticeSession(session)
      } else {
        // 仅保存到本地
        this.saveSessionLocally(session)
      }

      return session

    } catch (error) {
      console.error('开始练习会话失败:', error)
      throw error
    }
  }

  /**
   * 提交答案
   */
  async submitAnswer(
    sessionId: string,
    questionId: string,
    userAnswer: string
  ): Promise<{
    isCorrect: boolean
    correctAnswer: string
    explanation: string
    timeSpent: number
  }> {
    try {
      if (!this.currentSession || this.currentSession.id !== sessionId) {
        throw new Error('无效的练习会话')
      }

      // 获取题目信息
      const allQuestions = getAllQuestions()
      const question = allQuestions.find(q => q.id === questionId)

      if (!question) {
        throw new Error('题目不存在')
      }

      // 计算答题时间
      const timeSpent = Date.now() - this.currentSession.startTime

      // 检查答案 - 处理不同类型的答案
      let isCorrect = false
      let correctAnswerText = ''
      
      if (question.correctAnswer) {
        // 如果有单一正确答案
        if (typeof question.correctAnswer === 'string') {
          correctAnswerText = question.correctAnswer
          isCorrect = userAnswer.toLowerCase().trim() === question.correctAnswer.toLowerCase().trim()
        } else if (question.correctAnswer.type === 'choice' && question.correctAnswer.value) {
          correctAnswerText = question.correctAnswer.value.toString()
          isCorrect = userAnswer.toLowerCase().trim() === correctAnswerText.toLowerCase().trim()
        }
      } else if (question.correctAnswers && question.correctAnswers.length > 0) {
        // 如果有多个正确答案（位置答案）
        correctAnswerText = `位置: ${question.correctAnswers.map(a => `(${a.x},${a.y})`).join(', ')}`
        // 这里需要根据实际的答案格式来判断
        isCorrect = false // 暂时设为false，需要根据具体实现调整
      }

      // 记录答案
      const answerRecord = {
        questionId,
        userAnswer,
        correctAnswer: correctAnswerText,
        isCorrect,
        timeSpent,
        timestamp: Date.now()
      }

      this.currentSession.answers.push(answerRecord)

      // 更新会话统计
      if (isCorrect) {
        this.currentSession.metadata.correctCount++
        this.currentSession.score += this.calculateScore(timeSpent, question.difficulty)
      }

      this.currentSession.metadata.averageTime = 
        this.currentSession.answers.reduce((sum, a) => sum + a.timeSpent, 0) / 
        this.currentSession.answers.length

      // 保存更新的会话
      if (this.config.enableCOSSync) {
        await PracticeCOSStorage.savePracticeSession(this.currentSession)
      } else {
        this.saveSessionLocally(this.currentSession)
      }

      return {
        isCorrect,
        correctAnswer: correctAnswerText,
        explanation: question.explanation,
        timeSpent
      }

    } catch (error) {
      console.error('提交答案失败:', error)
      throw error
    }
  }

  /**
   * 完成练习会话
   */
  async completePracticeSession(sessionId: string): Promise<PracticeSessionResult> {
    try {
      if (!this.currentSession || this.currentSession.id !== sessionId) {
        throw new Error('无效的练习会话')
      }

      // 标记会话完成
      this.currentSession.endTime = Date.now()
      this.currentSession.status = 'completed'

      // 计算最终分数
      const finalScore = this.calculateFinalScore(this.currentSession)
      this.currentSession.score = finalScore

      // 更新用户进度
      const progress = await this.updateUserProgress(this.currentSession)

      // 检查成就和升级
      const achievements = this.checkAchievements(this.currentSession, progress)
      const levelUp = this.checkLevelUp(progress, this.currentSession.categoryId)
      const newBestScore = this.checkNewBestScore(progress, this.currentSession)

      // 保存最终会话
      if (this.config.enableCOSSync) {
        await PracticeCOSStorage.savePracticeSession(this.currentSession)
        await PracticeCOSStorage.savePracticeProgress(progress)
        
        // 更新排行榜
        await PracticeCOSStorage.updateLeaderboard(this.currentSession)
      } else {
        this.saveSessionLocally(this.currentSession)
        this.saveProgressLocally(progress)
      }

      const result: PracticeSessionResult = {
        session: this.currentSession,
        progress,
        achievements,
        levelUp,
        newBestScore
      }

      // 清空当前会话
      this.currentSession = null

      return result

    } catch (error) {
      console.error('完成练习会话失败:', error)
      throw error
    }
  }

  /**
   * 获取用户练习进度
   */
  async getUserProgress(): Promise<PracticeProgress> {
    try {
      let progress: PracticeProgress | null = null

      if (this.config.enableCOSSync) {
        progress = await PracticeCOSStorage.loadPracticeProgress(this.config.userId)
      }

      if (!progress) {
        progress = this.loadProgressLocally(this.config.userId)
      }

      if (!progress) {
        // 创建新的进度记录
        progress = this.createNewProgress(this.config.userId)
      }

      return progress

    } catch (error) {
      console.error('获取用户进度失败:', error)
      return this.createNewProgress(this.config.userId)
    }
  }

  /**
   * 获取用户练习历史
   */
  async getUserSessions(limit: number = 20): Promise<PracticeSession[]> {
    try {
      if (this.config.enableCOSSync) {
        return await PracticeCOSStorage.getUserSessions(this.config.userId, limit)
      } else {
        return this.getUserSessionsLocally(this.config.userId).slice(0, limit)
      }
    } catch (error) {
      console.error('获取用户会话失败:', error)
      return []
    }
  }

  /**
   * 同步数据
   */
  async syncData(): Promise<{
    success: boolean
    message: string
    details?: any
  }> {
    try {
      if (!this.config.enableCOSSync) {
        return {
          success: false,
          message: 'COS同步未启用'
        }
      }

      console.log('开始数据同步...')

      // 上传本地数据到 COS
      const uploadResult = await PracticeCOSStorage.syncLocalDataToCOS(this.config.userId)

      // 下载 COS 数据到本地
      const downloadResult = await PracticeCOSStorage.syncCOSDataToLocal(this.config.userId)

      // 记录同步时间
      wx.setStorageSync(`last_sync_${this.config.userId}`, Date.now())

      const success = uploadResult.errors.length === 0 && downloadResult.errors.length === 0

      return {
        success,
        message: success ? '数据同步成功' : '数据同步部分失败',
        details: {
          upload: uploadResult,
          download: downloadResult
        }
      }

    } catch (error) {
      console.error('数据同步失败:', error)
      return {
        success: false,
        message: `数据同步失败: ${error.message}`
      }
    }
  }

  /**
   * 获取存储统计
   */
  async getStorageStats(): Promise<any> {
    return await PracticeCOSStorage.getStorageStats(this.config.userId)
  }

  /**
   * 销毁引擎
   */
  destroy(): void {
    if (this.syncTimer) {
      clearInterval(this.syncTimer)
      this.syncTimer = null
    }
  }

  // ========== 私有方法 ==========

  /**
   * 初始化自动同步
   */
  private initAutoSync(): void {
    if (this.config.enableCOSSync && this.config.autoSyncInterval > 0) {
      this.syncTimer = setInterval(() => {
        this.syncData().catch(error => {
          console.error('自动同步失败:', error)
        })
      }, this.config.autoSyncInterval) as any
    }
  }

  /**
   * 生成会话ID
   */
  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`
  }

  /**
   * 计算答题分数
   */
  private calculateScore(timeSpent: number, difficulty: string): number {
    const baseScore = difficulty === 'easy' ? 10 : difficulty === 'medium' ? 20 : 30
    const timeBonus = Math.max(0, 30 - Math.floor(timeSpent / 1000)) // 30秒内有时间奖励
    return baseScore + timeBonus
  }

  /**
   * 计算最终分数
   */
  private calculateFinalScore(session: PracticeSession): number {
    const correctAnswers = session.answers.filter(a => a.isCorrect).length
    const totalAnswers = session.answers.length
    const accuracy = totalAnswers > 0 ? correctAnswers / totalAnswers : 0
    const baseScore = session.answers.reduce((sum, a) => sum + (a.isCorrect ? this.calculateScore(a.timeSpent, session.metadata.difficulty) : 0), 0)
    
    // 准确率奖励
    const accuracyBonus = accuracy >= 0.8 ? Math.floor(baseScore * 0.2) : 0
    
    return baseScore + accuracyBonus
  }

  /**
   * 更新用户进度
   */
  private async updateUserProgress(session: PracticeSession): Promise<PracticeProgress> {
    const progress = await this.getUserProgress()

    // 更新分类统计
    if (!progress.categoryStats[session.categoryId]) {
      progress.categoryStats[session.categoryId] = {
        totalAttempts: 0,
        correctAnswers: 0,
        averageScore: 0,
        bestScore: 0,
        totalTimeSpent: 0,
        lastPracticeTime: 0,
        streak: 0,
        level: 1
      }
    }

    const categoryStats = progress.categoryStats[session.categoryId]
    const correctCount = session.answers.filter(a => a.isCorrect).length

    categoryStats.totalAttempts++
    categoryStats.correctAnswers += correctCount
    categoryStats.averageScore = (categoryStats.averageScore * (categoryStats.totalAttempts - 1) + session.score) / categoryStats.totalAttempts
    categoryStats.bestScore = Math.max(categoryStats.bestScore, session.score)
    categoryStats.totalTimeSpent += session.endTime! - session.startTime
    categoryStats.lastPracticeTime = Date.now()

    // 更新连击
    if (correctCount === session.answers.length) {
      categoryStats.streak++
    } else {
      categoryStats.streak = 0
    }

    // 更新全局统计
    progress.globalStats.totalSessions++
    progress.globalStats.totalCorrectAnswers += correctCount
    progress.globalStats.overallAccuracy = progress.globalStats.totalCorrectAnswers / 
      Object.values(progress.categoryStats).reduce((sum, stats) => sum + stats.totalAttempts, 0)
    progress.globalStats.totalTimeSpent += session.endTime! - session.startTime

    // 更新全局连击
    if (correctCount === session.answers.length) {
      progress.globalStats.currentStreak++
      progress.globalStats.longestStreak = Math.max(progress.globalStats.longestStreak, progress.globalStats.currentStreak)
    } else {
      progress.globalStats.currentStreak = 0
    }

    progress.lastUpdated = Date.now()

    return progress
  }

  /**
   * 检查成就
   */
  private checkAchievements(session: PracticeSession, progress: PracticeProgress): string[] {
    const achievements: string[] = []

    // 首次完成
    if (progress.globalStats.totalSessions === 1) {
      achievements.push('first_practice')
    }

    // 连击成就
    if (progress.globalStats.currentStreak === 5) {
      achievements.push('streak_5')
    } else if (progress.globalStats.currentStreak === 10) {
      achievements.push('streak_10')
    }

    // 准确率成就
    if (progress.globalStats.overallAccuracy >= 0.9) {
      achievements.push('accuracy_90')
    }

    return achievements
  }

  /**
   * 检查升级
   */
  private checkLevelUp(progress: PracticeProgress, categoryId: string): boolean {
    const categoryStats = progress.categoryStats[categoryId]
    if (!categoryStats) return false

    const newLevel = Math.floor(categoryStats.totalAttempts / 10) + 1
    return newLevel > categoryStats.level
  }

  /**
   * 检查新最佳分数
   */
  private checkNewBestScore(progress: PracticeProgress, session: PracticeSession): boolean {
    const categoryStats = progress.categoryStats[session.categoryId]
    return categoryStats && session.score > categoryStats.bestScore
  }

  /**
   * 创建新的进度记录
   */
  private createNewProgress(userId: string): PracticeProgress {
    return {
      userId,
      categoryStats: {},
      globalStats: {
        totalSessions: 0,
        totalCorrectAnswers: 0,
        overallAccuracy: 0,
        totalTimeSpent: 0,
        currentStreak: 0,
        longestStreak: 0,
        achievements: []
      },
      lastUpdated: Date.now()
    }
  }

  // 本地存储方法（降级方案）
  private saveSessionLocally(session: PracticeSession): void {
    try {
      wx.setStorageSync(`practice_session_${session.id}`, session)
      
      const userSessionsKey = `practice_sessions_${session.userId}`
      const sessions = wx.getStorageSync(userSessionsKey) || []
      sessions.unshift(session)
      
      if (sessions.length > this.config.maxLocalSessions) {
        sessions.splice(this.config.maxLocalSessions)
      }
      
      wx.setStorageSync(userSessionsKey, sessions)
    } catch (error) {
      console.error('本地保存会话失败:', error)
    }
  }

  private saveProgressLocally(progress: PracticeProgress): void {
    try {
      wx.setStorageSync(`practice_progress_${progress.userId}`, progress)
    } catch (error) {
      console.error('本地保存进度失败:', error)
    }
  }

  private loadProgressLocally(userId: string): PracticeProgress | null {
    try {
      return wx.getStorageSync(`practice_progress_${userId}`) || null
    } catch (error) {
      console.error('本地加载进度失败:', error)
      return null
    }
  }

  private getUserSessionsLocally(userId: string): PracticeSession[] {
    try {
      return wx.getStorageSync(`practice_sessions_${userId}`) || []
    } catch (error) {
      console.error('本地获取会话失败:', error)
      return []
    }
  }
}