import { observable, action, computed } from 'mobx-miniprogram'
import { UserInfo, UserRole, Evaluation, UserSettings } from '../types/index'

// 用户状态管理
export const userStore = observable({
  // 状态数据
  userInfo: null as UserInfo | null,
  token: '',
  isLogin: false,
  isLoading: false,

  // 计算属性
  get isGuest() {
    return !this.isLogin || this.userInfo?.role === 'guest'
  },

  get displayName() {
    return this.userInfo?.nickname || '游客用户'
  },

  get userLevel() {
    return this.userInfo?.level || 0
  },

  // 操作方法
  setUserInfo: action(function (userInfo: UserInfo | null) {
    this.userInfo = userInfo
    this.isLogin = !!userInfo

    // 持久化存储
    if (userInfo) {
      wx.setStorageSync('userInfo', userInfo)
    } else {
      wx.removeStorageSync('userInfo')
    }
  }),

  setToken: action(function (token: string) {
    this.token = token
    if (token) {
      wx.setStorageSync('token', token)
    } else {
      wx.removeStorageSync('token')
    }
  }),

  setLoading: action(function (loading: boolean) {
    this.isLoading = loading
  }),

  // 登录
  login: action(function (userInfo: UserInfo, token: string) {
    this.setUserInfo(userInfo)
    this.setToken(token)
  }),

  // 登出
  logout: action(function () {
    this.setUserInfo(null)
    this.setToken('')
    wx.clearStorageSync()
  }),

  // 更新用户信息
  updateUserInfo: action(function (updates: Partial<UserInfo>) {
    if (this.userInfo) {
      Object.assign(this.userInfo, updates)
      wx.setStorageSync('userInfo', this.userInfo)
    }
  }),

  // 初始化（从本地存储恢复）
  init: action(function () {
    try {
      const userInfo = wx.getStorageSync('userInfo')
      const token = wx.getStorageSync('token')

      if (userInfo && token) {
        this.userInfo = userInfo
        this.token = token
        this.isLogin = true
      }
    } catch (error) {
      console.error('初始化用户状态失败:', error)
    }
  })
})

// 评测状态管理
export const evaluationStore = observable({
  // 状态数据
  currentEvaluation: null as Evaluation | null,
  evaluationHistory: [] as Evaluation[],
  isAnalyzing: false,
  analysisProgress: 0,

  // 计算属性
  get hasHistory() {
    return this.evaluationHistory.length > 0
  },

  get recentEvaluations() {
    return this.evaluationHistory.slice(0, 10)
  },

  get averageScore() {
    if (this.evaluationHistory.length === 0) return 0
    const total = this.evaluationHistory.reduce((sum, evaluation) => sum + evaluation.score, 0)
    return Math.round(total / this.evaluationHistory.length)
  },

  // 操作方法
  setCurrentEvaluation: action(function (evaluation: Evaluation | null) {
    this.currentEvaluation = evaluation
  }),

  addEvaluation: action(function (evaluation: Evaluation) {
    this.evaluationHistory.unshift(evaluation)
    this.currentEvaluation = evaluation

    // 限制历史记录数量
    if (this.evaluationHistory.length > 100) {
      this.evaluationHistory = this.evaluationHistory.slice(0, 100)
    }

    // 持久化存储
    wx.setStorageSync('evaluationHistory', this.evaluationHistory)
  }),

  setAnalyzing: action(function (analyzing: boolean) {
    this.isAnalyzing = analyzing
    if (!analyzing) {
      this.analysisProgress = 0
    }
  }),

  setAnalysisProgress: action(function (progress: number) {
    this.analysisProgress = Math.max(0, Math.min(100, progress))
  }),

  // 加载历史记录
  loadHistory: action(function () {
    try {
      const history = wx.getStorageSync('evaluationHistory') || []
      this.evaluationHistory = history
    } catch (error) {
      console.error('加载评测历史失败:', error)
    }
  }),

  // 清空历史记录
  clearHistory: action(function () {
    this.evaluationHistory = []
    this.currentEvaluation = null
    wx.removeStorageSync('evaluationHistory')
  })
})

// 应用设置状态管理
export const settingsStore = observable({
  // 状态数据
  settings: {
    theme: 'light',
    language: 'zh',
    notifications: {
      evaluation: true,
      system: true,
      social: false
    },
    privacy: {
      showLevel: true,
      showHistory: true,
      allowFriendRequest: true
    }
  } as UserSettings,

  // 操作方法
  updateSettings: action(function (updates: Partial<UserSettings>) {
    Object.assign(this.settings, updates)
    wx.setStorageSync('userSettings', this.settings)
  }),

  updateNotifications: action(function (notifications: Partial<UserSettings['notifications']>) {
    Object.assign(this.settings.notifications, notifications)
    wx.setStorageSync('userSettings', this.settings)
  }),

  updatePrivacy: action(function (privacy: Partial<UserSettings['privacy']>) {
    Object.assign(this.settings.privacy, privacy)
    wx.setStorageSync('userSettings', this.settings)
  }),

  // 初始化设置
  init: action(function () {
    try {
      const settings = wx.getStorageSync('userSettings')
      if (settings) {
        Object.assign(this.settings, settings)
      }
    } catch (error) {
      console.error('初始化设置失败:', error)
    }
  }),

  // 重置设置
  reset: action(function () {
    this.settings = {
      theme: 'light',
      language: 'zh',
      notifications: {
        evaluation: true,
        system: true,
        social: false
      },
      privacy: {
        showLevel: true,
        showHistory: true,
        allowFriendRequest: true
      }
    }
    wx.setStorageSync('userSettings', this.settings)
  })
})

// 应用状态管理
export const appStore = observable({
  // 状态数据
  isReady: false,
  networkStatus: 'unknown' as 'wifi' | '2g' | '3g' | '4g' | '5g' | 'unknown' | 'none',
  systemInfo: null as WechatMiniprogram.SystemInfo | null,

  // 计算属性
  get isOnline() {
    return this.networkStatus !== 'none'
  },

  get isSlowNetwork() {
    return ['2g', '3g'].includes(this.networkStatus)
  },

  // 操作方法
  setReady: action(function (ready: boolean) {
    this.isReady = ready
  }),

  setNetworkStatus: action(function (status: typeof this.networkStatus) {
    this.networkStatus = status
  }),

  setSystemInfo: action(function (info: WechatMiniprogram.SystemInfo) {
    this.systemInfo = info
  }),

  // 初始化应用
  init: action(function () {
    // 获取系统信息
    wx.getSystemInfo({
      success: (res) => {
        this.setSystemInfo(res)
      }
    })

    // 监听网络状态
    wx.getNetworkType({
      success: (res) => {
        this.setNetworkStatus(res.networkType as any)
      }
    })

    wx.onNetworkStatusChange((res) => {
      this.setNetworkStatus(res.networkType as any)
    })

    // 初始化各个store
    userStore.init()
    evaluationStore.loadHistory()
    settingsStore.init()

    this.setReady(true)
  })
})

// 导出所有store
export default {
  userStore,
  evaluationStore,
  settingsStore,
  appStore
}

// 导出页面store（用于兼容性）
export const pageStore = {
  userStore,
  evaluationStore,
  settingsStore,
  appStore
}

// 导出 MobX 相关函数用于页面绑定
export const createStoreBehavior = () => ({
  // 空的 behavior，用于兼容性
})

export const storeBindings = {
  // 空的绑定配置，用于兼容性
}
