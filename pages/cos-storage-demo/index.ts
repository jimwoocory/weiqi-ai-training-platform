// COS存储演示页面
import { PracticeEngineCOS, PracticeEngineConfig } from '../../utils/practice-engine-cos'
import { PracticeSession } from '../../utils/practice-cos-storage'

interface DemoPageData {
  cosEnabled: boolean
  syncStatus: string
  storageStats: any
  lastSyncTime: string
  userSessions: PracticeSession[]
  syncResult: any
  syncing: boolean
  logs: Array<{
    time: string
    message: string
    type: 'info' | 'success' | 'error' | 'warning'
  }>
  logScrollTop: number
}

Page({
  data: {
    cosEnabled: true,
    syncStatus: '未同步',
    storageStats: null,
    lastSyncTime: '从未同步',
    userSessions: [],
    syncResult: null,
    syncing: false,
    logs: [],
    logScrollTop: 0
  } as DemoPageData,

  practiceEngine: null as PracticeEngineCOS | null,

  async onLoad() {
    this.addLog('页面加载', 'info')
    await this.initializePracticeEngine()
    await this.refreshStatus()
  },

  onUnload() {
    if (this.practiceEngine) {
      this.practiceEngine.destroy()
      this.practiceEngine = null
    }
  },

  /**
   * 初始化练习引擎
   */
  async initializePracticeEngine() {
    try {
      this.addLog('初始化练习引擎...', 'info')

      // 获取用户ID
      const userInfo = wx.getStorageSync('userInfo')
      const userId = userInfo?.id || 'demo_user_' + Date.now()

      // 配置引擎
      const config: PracticeEngineConfig = {
        userId,
        enableCOSSync: this.data.cosEnabled,
        autoSyncInterval: 0, // 演示页面不启用自动同步
        maxLocalSessions: 50
      }

      // 创建引擎实例
      this.practiceEngine = new PracticeEngineCOS(config)

      this.addLog(`练习引擎初始化成功 (用户: ${userId})`, 'success')

    } catch (error) {
      this.addLog(`初始化失败: ${error.message}`, 'error')
      console.error('初始化练习引擎失败:', error)
    }
  },

  /**
   * 刷新状态
   */
  async refreshStatus() {
    try {
      this.addLog('刷新存储状态...', 'info')

      if (!this.practiceEngine) {
        this.addLog('练习引擎未初始化', 'error')
        return
      }

      // 获取存储统计
      const stats = await this.practiceEngine.getStorageStats()
      
      // 格式化最后同步时间
      const lastSyncTime = stats.lastSyncTime > 0 
        ? new Date(stats.lastSyncTime).toLocaleString()
        : '从未同步'

      this.setData({
        storageStats: stats,
        lastSyncTime,
        syncStatus: stats.cosAvailable ? '可用' : '不可用'
      })

      this.addLog('状态刷新完成', 'success')

    } catch (error) {
      this.addLog(`刷新状态失败: ${error.message}`, 'error')
      console.error('刷新状态失败:', error)
    }
  },

  /**
   * 创建测试会话
   */
  async createTestSession() {
    try {
      this.addLog('创建测试练习会话...', 'info')

      if (!this.practiceEngine) {
        this.addLog('练习引擎未初始化', 'error')
        return
      }

      // 随机选择一个分类
      const categories = ['life_death', 'tesuji', 'joseki', 'endgame', 'opening', 'capture']
      const randomCategory = categories[Math.floor(Math.random() * categories.length)]

      // 开始新会话
      const session = await this.practiceEngine.startPracticeSession(randomCategory)

      // 模拟答题
      await this.simulateAnswering(session)

      this.addLog(`测试会话创建成功: ${session.id}`, 'success')
      
      // 刷新会话列表
      await this.loadUserSessions()

    } catch (error) {
      this.addLog(`创建会话失败: ${error.message}`, 'error')
      console.error('创建测试会话失败:', error)
    }
  },

  /**
   * 模拟答题过程
   */
  async simulateAnswering(session: PracticeSession) {
    try {
      // 模拟提交答案
      const result = await this.practiceEngine!.submitAnswer(
        session.id,
        session.questionId,
        '模拟答案'
      )

      this.addLog(`模拟答题: ${result.isCorrect ? '正确' : '错误'}`, 'info')

      // 完成会话
      const sessionResult = await this.practiceEngine!.completePracticeSession(session.id)

      this.addLog(`会话完成，得分: ${sessionResult.session.score}`, 'success')

    } catch (error) {
      this.addLog(`模拟答题失败: ${error.message}`, 'error')
    }
  },

  /**
   * 加载用户会话
   */
  async loadUserSessions() {
    try {
      this.addLog('加载用户会话列表...', 'info')

      if (!this.practiceEngine) {
        this.addLog('练习引擎未初始化', 'error')
        return
      }

      const sessions = await this.practiceEngine.getUserSessions(20)
      
      // 格式化会话数据
      const formattedSessions = sessions.map(session => ({
        ...session,
        startTime: new Date(session.startTime).toLocaleString()
      }))

      this.setData({ userSessions: formattedSessions })

      this.addLog(`加载完成，共${sessions.length}个会话`, 'success')

    } catch (error) {
      this.addLog(`加载会话失败: ${error.message}`, 'error')
      console.error('加载用户会话失败:', error)
    }
  },

  /**
   * 清空所有会话
   */
  async clearAllSessions() {
    try {
      wx.showModal({
        title: '确认清空',
        content: '确定要清空所有练习会话吗？此操作不可恢复。',
        confirmText: '清空',
        confirmColor: '#ff4444',
        success: async (res) => {
          if (res.confirm) {
            this.addLog('清空所有会话...', 'warning')
            
            // 清空本地存储
            const userInfo = wx.getStorageSync('userInfo')
            const userId = userInfo?.id || 'demo_user_' + Date.now()
            
            try {
              // 清空本地会话数据
              wx.removeStorageSync(`practice_sessions_${userId}`)
              wx.removeStorageSync(`practice_progress_${userId}`)
              
              this.setData({ userSessions: [] })
              this.addLog('本地会话已清空', 'success')
              
              await this.refreshStatus()
              
            } catch (error) {
              this.addLog(`清空失败: ${error.message}`, 'error')
            }
          }
        }
      })
    } catch (error) {
      this.addLog(`清空操作失败: ${error.message}`, 'error')
    }
  },

  /**
   * 手动同步
   */
  async manualSync() {
    try {
      this.setData({ syncing: true })
      this.addLog('开始手动同步...', 'info')

      if (!this.practiceEngine) {
        this.addLog('练习引擎未初始化', 'error')
        return
      }

      const result = await this.practiceEngine.syncData()

      this.setData({ 
        syncResult: result,
        syncing: false
      })

      if (result.success) {
        this.addLog('数据同步成功', 'success')
      } else {
        this.addLog(`同步失败: ${result.message}`, 'error')
      }

      await this.refreshStatus()

    } catch (error) {
      this.setData({ syncing: false })
      this.addLog(`同步异常: ${error.message}`, 'error')
      console.error('手动同步失败:', error)
    }
  },

  /**
   * 本地数据同步到COS
   */
  async syncLocalToCOS() {
    try {
      this.addLog('本地数据同步到COS...', 'info')
      // 这里可以调用具体的上传方法
      this.addLog('功能开发中...', 'warning')
    } catch (error) {
      this.addLog(`同步失败: ${error.message}`, 'error')
    }
  },

  /**
   * COS数据同步到本地
   */
  async syncCOSToLocal() {
    try {
      this.addLog('COS数据同步到本地...', 'info')
      // 这里可以调用具体的下载方法
      this.addLog('功能开发中...', 'warning')
    } catch (error) {
      this.addLog(`同步失败: ${error.message}`, 'error')
    }
  },

  /**
   * 启用COS模式
   */
  async enableCOSMode() {
    if (this.data.cosEnabled) return

    try {
      this.addLog('切换到COS模式...', 'info')
      
      this.setData({ cosEnabled: true })
      
      // 重新初始化引擎
      if (this.practiceEngine) {
        this.practiceEngine.destroy()
      }
      
      await this.initializePracticeEngine()
      await this.refreshStatus()
      
      this.addLog('已切换到COS模式', 'success')

    } catch (error) {
      this.addLog(`切换失败: ${error.message}`, 'error')
      this.setData({ cosEnabled: false })
    }
  },

  /**
   * 启用本地模式
   */
  async enableLocalMode() {
    if (!this.data.cosEnabled) return

    try {
      this.addLog('切换到本地模式...', 'info')
      
      this.setData({ cosEnabled: false })
      
      // 重新初始化引擎
      if (this.practiceEngine) {
        this.practiceEngine.destroy()
      }
      
      await this.initializePracticeEngine()
      await this.refreshStatus()
      
      this.addLog('已切换到本地模式', 'success')

    } catch (error) {
      this.addLog(`切换失败: ${error.message}`, 'error')
      this.setData({ cosEnabled: true })
    }
  },

  /**
   * 添加日志
   */
  addLog(message: string, type: 'info' | 'success' | 'error' | 'warning' = 'info') {
    const logs = this.data.logs
    const newLog = {
      time: new Date().toLocaleTimeString(),
      message,
      type
    }
    
    logs.unshift(newLog)
    
    // 只保留最近50条日志
    if (logs.length > 50) {
      logs.splice(50)
    }
    
    this.setData({ 
      logs,
      logScrollTop: 0 // 滚动到顶部显示最新日志
    })
  },

  /**
   * 清空日志
   */
  clearLogs() {
    this.setData({ logs: [] })
  },

  /**
   * 返回练习页面
   */
  goBack() {
    wx.navigateBack({
      delta: 1,
      fail: () => {
        wx.redirectTo({
          url: '/pages/practice/index'
        })
      }
    })
  }
})