// 练习引擎 COS 存储服务
import requestAPI from './request'

export interface PracticeSession {
  id: string
  userId: string
  categoryId: string
  questionId: string
  startTime: number
  endTime?: number
  answers: Array<{
    questionId: string
    userAnswer: string
    correctAnswer: string
    isCorrect: boolean
    timeSpent: number
    timestamp: number
  }>
  score: number
  status: 'active' | 'completed' | 'abandoned'
  metadata: {
    difficulty: string
    totalQuestions: number
    correctCount: number
    averageTime: number
  }
}

export interface PracticeProgress {
  userId: string
  categoryStats: Record<string, {
    totalAttempts: number
    correctAnswers: number
    averageScore: number
    bestScore: number
    totalTimeSpent: number
    lastPracticeTime: number
    streak: number
    level: number
  }>
  globalStats: {
    totalSessions: number
    totalCorrectAnswers: number
    overallAccuracy: number
    totalTimeSpent: number
    currentStreak: number
    longestStreak: number
    achievements: string[]
  }
  lastUpdated: number
}

export interface PracticeLeaderboard {
  daily: Array<{
    userId: string
    username: string
    avatar: string
    score: number
    accuracy: number
    sessionsCount: number
  }>
  weekly: Array<{
    userId: string
    username: string
    avatar: string
    score: number
    accuracy: number
    sessionsCount: number
  }>
  monthly: Array<{
    userId: string
    username: string
    avatar: string
    score: number
    accuracy: number
    sessionsCount: number
  }>
  lastUpdated: number
}

export class PracticeCOSStorage {
  private static readonly COS_DOMAIN = 'https://zengfei001-1308520983.cos.ap-guangzhou.myqcloud.com'
  private static readonly PRACTICE_API = '/api/practice'

  /**
   * 保存练习会话到 COS
   */
  static async savePracticeSession(session: PracticeSession): Promise<boolean> {
    try {
      console.log('保存练习会话到 COS:', session.id)

      const response = await requestAPI.post<any>(
        `${this.PRACTICE_API}/sessions`,
        {
          sessionData: session,
          bucket: 'zengfei001-1308520983',
          region: 'ap-guangzhou',
          key: `practice/sessions/${session.userId}/${session.id}.json`
        },
        { timeout: 10000 }
      )

      return response.data.success
    } catch (error) {
      console.error('保存练习会话失败:', error)
      // 降级到本地存储
      return this.saveSessionLocally(session)
    }
  }

  /**
   * 从 COS 加载练习会话
   */
  static async loadPracticeSession(userId: string, sessionId: string): Promise<PracticeSession | null> {
    try {
      const response = await requestAPI.get<any>(
        `${this.PRACTICE_API}/sessions/${userId}/${sessionId}`,
        { timeout: 5000 }
      )

      if (response.data.success) {
        return response.data.session
      }
      return null
    } catch (error) {
      console.error('加载练习会话失败:', error)
      // 降级到本地存储
      return this.loadSessionLocally(sessionId)
    }
  }

  /**
   * 获取用户的所有练习会话
   */
  static async getUserSessions(userId: string, limit: number = 50): Promise<PracticeSession[]> {
    try {
      const response = await requestAPI.get<any>(
        `${this.PRACTICE_API}/sessions/${userId}?limit=${limit}`,
        { timeout: 10000 }
      )

      if (response.data.success) {
        return response.data.sessions || []
      }
      return []
    } catch (error) {
      console.error('获取用户会话失败:', error)
      // 降级到本地存储
      return this.getUserSessionsLocally(userId)
    }
  }

  /**
   * 保存用户练习进度到 COS
   */
  static async savePracticeProgress(progress: PracticeProgress): Promise<boolean> {
    try {
      console.log('保存练习进度到 COS:', progress.userId)

      const response = await requestAPI.post<any>(
        `${this.PRACTICE_API}/progress`,
        {
          progressData: progress,
          bucket: 'zengfei001-1308520983',
          region: 'ap-guangzhou',
          key: `practice/progress/${progress.userId}.json`
        },
        { timeout: 10000 }
      )

      return response.data.success
    } catch (error) {
      console.error('保存练习进度失败:', error)
      // 降级到本地存储
      return this.saveProgressLocally(progress)
    }
  }

  /**
   * 从 COS 加载用户练习进度
   */
  static async loadPracticeProgress(userId: string): Promise<PracticeProgress | null> {
    try {
      const response = await requestAPI.get<any>(
        `${this.PRACTICE_API}/progress/${userId}`,
        { timeout: 5000 }
      )

      if (response.data.success) {
        return response.data.progress
      }
      return null
    } catch (error) {
      console.error('加载练习进度失败:', error)
      // 降级到本地存储
      return this.loadProgressLocally(userId)
    }
  }

  /**
   * 获取排行榜数据
   */
  static async getLeaderboard(): Promise<PracticeLeaderboard | null> {
    try {
      const response = await requestAPI.get<any>(
        `${this.PRACTICE_API}/leaderboard`,
        { timeout: 8000 }
      )

      if (response.data.success) {
        return response.data.leaderboard
      }
      return null
    } catch (error) {
      console.error('获取排行榜失败:', error)
      return null
    }
  }

  /**
   * 更新排行榜（通常在会话完成后调用）
   */
  static async updateLeaderboard(session: PracticeSession): Promise<boolean> {
    try {
      const response = await requestAPI.post<any>(
        `${this.PRACTICE_API}/leaderboard/update`,
        {
          sessionData: session,
          bucket: 'zengfei001-1308520983',
          region: 'ap-guangzhou'
        },
        { timeout: 10000 }
      )

      return response.data.success
    } catch (error) {
      console.error('更新排行榜失败:', error)
      return false
    }
  }

  /**
   * 同步本地数据到 COS
   */
  static async syncLocalDataToCOS(userId: string): Promise<{
    sessionsSynced: number
    progressSynced: boolean
    errors: string[]
  }> {
    const result = {
      sessionsSynced: 0,
      progressSynced: false,
      errors: [] as string[]
    }

    try {
      // 1. 同步练习会话
      const localSessions = this.getUserSessionsLocally(userId)
      for (const session of localSessions) {
        try {
          const success = await this.savePracticeSession(session)
          if (success) {
            result.sessionsSynced++
          } else {
            result.errors.push(`会话同步失败: ${session.id}`)
          }
        } catch (error) {
          result.errors.push(`会话同步异常: ${session.id} - ${error.message}`)
        }
      }

      // 2. 同步练习进度
      const localProgress = this.loadProgressLocally(userId)
      if (localProgress) {
        try {
          result.progressSynced = await this.savePracticeProgress(localProgress)
          if (!result.progressSynced) {
            result.errors.push('进度同步失败')
          }
        } catch (error) {
          result.errors.push(`进度同步异常: ${error.message}`)
        }
      }

      console.log('数据同步完成:', result)
      return result

    } catch (error) {
      console.error('数据同步失败:', error)
      result.errors.push(`同步异常: ${error.message}`)
      return result
    }
  }

  /**
   * 从 COS 同步数据到本地
   */
  static async syncCOSDataToLocal(userId: string): Promise<{
    sessionsLoaded: number
    progressLoaded: boolean
    errors: string[]
  }> {
    const result = {
      sessionsLoaded: 0,
      progressLoaded: false,
      errors: [] as string[]
    }

    try {
      // 1. 同步练习会话
      const cosSessions = await this.getUserSessions(userId)
      for (const session of cosSessions) {
        try {
          this.saveSessionLocally(session)
          result.sessionsLoaded++
        } catch (error) {
          result.errors.push(`会话加载异常: ${session.id} - ${error.message}`)
        }
      }

      // 2. 同步练习进度
      const cosProgress = await this.loadPracticeProgress(userId)
      if (cosProgress) {
        try {
          this.saveProgressLocally(cosProgress)
          result.progressLoaded = true
        } catch (error) {
          result.errors.push(`进度加载异常: ${error.message}`)
        }
      }

      console.log('COS数据同步到本地完成:', result)
      return result

    } catch (error) {
      console.error('COS数据同步失败:', error)
      result.errors.push(`同步异常: ${error.message}`)
      return result
    }
  }

  /**
   * 删除用户的所有练习数据
   */
  static async deleteUserData(userId: string): Promise<boolean> {
    try {
      const response = await requestAPI.delete<any>(
        `${this.PRACTICE_API}/users/${userId}`,
        {
          data: {
            bucket: 'zengfei001-1308520983',
            region: 'ap-guangzhou'
          }
        }
      )

      // 同时清理本地数据
      this.clearLocalData(userId)

      return response.data.success
    } catch (error) {
      console.error('删除用户数据失败:', error)
      return false
    }
  }

  // ========== 本地存储降级方案 ==========

  /**
   * 本地保存练习会话（降级方案）
   */
  private static saveSessionLocally(session: PracticeSession): boolean {
    try {
      const key = `practice_session_${session.id}`
      wx.setStorageSync(key, session)

      // 更新会话列表
      const userSessionsKey = `practice_sessions_${session.userId}`
      const sessions = wx.getStorageSync(userSessionsKey) || []
      const existingIndex = sessions.findIndex((s: PracticeSession) => s.id === session.id)

      if (existingIndex >= 0) {
        sessions[existingIndex] = session
      } else {
        sessions.unshift(session)
      }

      // 只保留最近100个会话
      if (sessions.length > 100) {
        sessions.splice(100)
      }

      wx.setStorageSync(userSessionsKey, sessions)
      return true
    } catch (error) {
      console.error('本地保存会话失败:', error)
      return false
    }
  }

  /**
   * 本地加载练习会话（降级方案）
   */
  private static loadSessionLocally(sessionId: string): PracticeSession | null {
    try {
      const key = `practice_session_${sessionId}`
      return wx.getStorageSync(key) || null
    } catch (error) {
      console.error('本地加载会话失败:', error)
      return null
    }
  }

  /**
   * 本地获取用户会话列表（降级方案）
   */
  private static getUserSessionsLocally(userId: string): PracticeSession[] {
    try {
      const key = `practice_sessions_${userId}`
      return wx.getStorageSync(key) || []
    } catch (error) {
      console.error('本地获取用户会话失败:', error)
      return []
    }
  }

  /**
   * 本地保存练习进度（降级方案）
   */
  private static saveProgressLocally(progress: PracticeProgress): boolean {
    try {
      const key = `practice_progress_${progress.userId}`
      wx.setStorageSync(key, progress)
      return true
    } catch (error) {
      console.error('本地保存进度失败:', error)
      return false
    }
  }

  /**
   * 本地加载练习进度（降级方案）
   */
  private static loadProgressLocally(userId: string): PracticeProgress | null {
    try {
      const key = `practice_progress_${userId}`
      return wx.getStorageSync(key) || null
    } catch (error) {
      console.error('本地加载进度失败:', error)
      return null
    }
  }

  /**
   * 清理本地数据
   */
  private static clearLocalData(userId: string): void {
    try {
      // 清理会话数据
      const sessionsKey = `practice_sessions_${userId}`
      const sessions = wx.getStorageSync(sessionsKey) || []
      
      sessions.forEach((session: PracticeSession) => {
        wx.removeStorageSync(`practice_session_${session.id}`)
      })
      
      wx.removeStorageSync(sessionsKey)

      // 清理进度数据
      wx.removeStorageSync(`practice_progress_${userId}`)

    } catch (error) {
      console.error('清理本地数据失败:', error)
    }
  }

  /**
   * 获取存储统计信息
   */
  static async getStorageStats(userId: string): Promise<{
    cosAvailable: boolean
    localSessions: number
    cosSessions: number
    lastSyncTime: number
    storageUsed: number
  }> {
    try {
      // 检查 COS 可用性
      let cosAvailable = false
      let cosSessions = 0
      
      try {
        const sessions = await this.getUserSessions(userId, 1)
        cosAvailable = true
        cosSessions = sessions.length
      } catch (error) {
        cosAvailable = false
      }

      // 本地统计
      const localSessions = this.getUserSessionsLocally(userId).length
      const lastSyncTime = wx.getStorageSync(`last_sync_${userId}`) || 0

      // 存储使用量估算
      const storageInfo = wx.getStorageInfoSync()
      const storageUsed = storageInfo.currentSize || 0

      return {
        cosAvailable,
        localSessions,
        cosSessions,
        lastSyncTime,
        storageUsed
      }
    } catch (error) {
      console.error('获取存储统计失败:', error)
      return {
        cosAvailable: false,
        localSessions: 0,
        cosSessions: 0,
        lastSyncTime: 0,
        storageUsed: 0
      }
    }
  }
}