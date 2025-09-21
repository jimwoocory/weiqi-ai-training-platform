// 练习入口页面 - TypeScript版本
import {
  QuestionCategory,
  PracticeLevel,
  PracticeSettings,
  PracticeStats,
  DailyChallenge,
  PracticeHistory,
  QuestionType,
  QuestionDifficulty
} from '../../types/practice'
import { QUESTION_CATEGORIES, getQuestionsByCategory, getAllQuestions } from '../../data/questions'
import { PracticeEngineCOS, PracticeEngineConfig } from '../../utils/practice-engine-cos'

interface PracticePageData {
  practiceMode: 'category' | 'level' | 'random'
  categories: QuestionCategory[]
  levels: PracticeLevel[]
  randomSettings: {
    count: number
    minDifficulty: QuestionDifficulty
    maxDifficulty: QuestionDifficulty
    selectedTypes: string[]
  }
  difficultyOptions: Array<{
    id: QuestionDifficulty
    name: string
  }>
  questionTypes: Array<{
    id: string
    name: string
    icon: string
    selected: boolean
  }>
  canStartRandom: boolean
  recentHistory: PracticeHistory[]
  dailyChallenge: DailyChallenge | null
  showStatsModal: boolean
  practiceStats: PracticeStats | null
  
  // 调试相关
  showDebug: boolean
  totalQuestions: number
  
  // COS 存储相关
  cosEnabled: boolean
  syncStatus: string
  storageStats: any
}

Page({
  data: {
    practiceMode: 'category',
    categories: [],
    levels: [],
    randomSettings: {
      count: 20,
      minDifficulty: 'beginner' as QuestionDifficulty,
      maxDifficulty: 'advanced' as QuestionDifficulty,
      selectedTypes: []
    },
    difficultyOptions: [
      { id: 'beginner' as QuestionDifficulty, name: '初级' },
      { id: 'intermediate' as QuestionDifficulty, name: '中级' },
      { id: 'advanced' as QuestionDifficulty, name: '高级' },
      { id: 'expert' as QuestionDifficulty, name: '专家级' }
    ],
    questionTypes: [],
    canStartRandom: false,
    recentHistory: [],
    dailyChallenge: null,
    showStatsModal: false,
    practiceStats: null,
    
    // 调试相关
    showDebug: false,
    totalQuestions: 0,
    
    // COS 存储相关
    cosEnabled: true,
    syncStatus: '未同步',
    storageStats: null
  } as PracticePageData,

  // 练习引擎实例
  practiceEngine: null as PracticeEngineCOS | null,

  async onLoad() {
    console.log('练习页面加载')
    await this.initializePracticeEngine()
    await this.initializeData()
  },

  async onShow() {
    // 页面显示时刷新数据
    await this.refreshRecentData()
    await this.updateStorageStats()
  },

  onUnload() {
    // 页面卸载时销毁引擎
    if (this.practiceEngine) {
      this.practiceEngine.destroy()
      this.practiceEngine = null
    }
  },

  async onPullDownRefresh() {
    await this.refreshData()
    wx.stopPullDownRefresh()
  },

  /**
   * 初始化练习引擎
   */
  async initializePracticeEngine() {
    try {
      // 获取用户ID（这里使用模拟ID，实际应该从登录状态获取）
      const userInfo = wx.getStorageSync('userInfo')
      const userId = userInfo?.id || 'demo_user_' + Date.now()

      // 配置练习引擎
      const config: PracticeEngineConfig = {
        userId,
        enableCOSSync: this.data.cosEnabled,
        autoSyncInterval: 5 * 60 * 1000, // 5分钟自动同步
        maxLocalSessions: 100
      }

      // 创建引擎实例
      this.practiceEngine = new PracticeEngineCOS(config)

      console.log('练习引擎初始化完成:', config)

      // 尝试同步数据
      if (config.enableCOSSync) {
        this.syncDataInBackground()
      }

    } catch (error) {
      console.error('初始化练习引擎失败:', error)
      // 降级到本地模式
      this.setData({ cosEnabled: false })
    }
  },

  /**
   * 后台同步数据
   */
  async syncDataInBackground() {
    try {
      this.setData({ syncStatus: '同步中...' })
      
      if (this.practiceEngine) {
        const result = await this.practiceEngine.syncData()
        
        if (result.success) {
          this.setData({ syncStatus: '已同步' })
          console.log('数据同步成功:', result)
        } else {
          this.setData({ syncStatus: '同步失败' })
          console.warn('数据同步失败:', result.message)
        }
      }
    } catch (error) {
      console.error('后台同步失败:', error)
      this.setData({ syncStatus: '同步异常' })
    }
  },

  /**
   * 更新存储统计
   */
  async updateStorageStats() {
    try {
      if (this.practiceEngine) {
        const stats = await this.practiceEngine.getStorageStats()
        this.setData({ storageStats: stats })
      }
    } catch (error) {
      console.error('更新存储统计失败:', error)
    }
  },

  /**
   * 初始化页面数据
   */
  async initializeData() {
    try {
      wx.showLoading({ title: '加载中...' })

      await Promise.all([
        this.loadCategories(),
        this.loadLevels(),
        this.loadQuestionTypes(),
        this.loadRecentHistory(),
        this.loadDailyChallenge()
      ])

      this.checkRandomSettings()
      wx.hideLoading()

    } catch (error) {
      console.error('初始化数据失败:', error)
      wx.hideLoading()
      wx.showToast({
        title: '加载失败',
        icon: 'error'
      })
    }
  },

  /**
   * 刷新所有数据
   */
  async refreshData() {
    try {
      await Promise.all([
        this.loadCategories(),
        this.loadLevels(),
        this.loadRecentHistory(),
        this.loadDailyChallenge()
      ])
    } catch (error) {
      console.error('刷新数据失败:', error)
    }
  },

  /**
   * 刷新最近数据
   */
  async refreshRecentData() {
    try {
      await Promise.all([
        this.loadRecentHistory(),
        this.loadDailyChallenge()
      ])
    } catch (error) {
      console.error('刷新最近数据失败:', error)
    }
  },

  /**
   * 加载题目分类
   */
  async loadCategories() {
    try {
      console.log('开始加载题目分类...')
      console.log('QUESTION_CATEGORIES:', QUESTION_CATEGORIES)
      
      // 使用真实的题目分类数据
      const categories = QUESTION_CATEGORIES.map(category => {
        const questions = getQuestionsByCategory(category.id)
        console.log(`分类 ${category.name} (${category.id}) 的题目数量:`, questions.length)
        
        // 使用新的COS引擎获取统计数据
        const completedCount = this.getCompletedCount(category.id)
        const accuracy = this.getCategoryAccuracy(category.id)
        
        return {
          ...category,
          totalCount: questions.length,
          completedCount,
          accuracy,
          newCount: questions.length, // 显示实际题目数量作为新题目
          progress: questions.length > 0 ? Math.round((completedCount / questions.length) * 100) : 0
        }
      })

      console.log('处理后的分类数据:', categories)
      
      // 计算总题目数量
      const totalQuestions = categories.reduce((sum, cat) => sum + cat.totalCount, 0)
      console.log('总题目数量:', totalQuestions)
      
      this.setData({ 
        categories,
        totalQuestions 
      })
      console.log('分类数据已设置到页面')

    } catch (error) {
      console.error('加载题目分类失败:', error)
      throw error
    }
  },

  /**
   * 加载等级信息
   */
  async loadLevels() {
    try {
      // 根据用户进度生成等级信息
      const mockLevels: PracticeLevel[] = [
        {
          id: 'beginner_1',
          name: '入门级',
          description: '适合刚学围棋的初学者',
          icon: '🌱',
          stars: 1,
          locked: false,
          progress: this.getLevelProgress('beginner_1')
        },
        {
          id: 'beginner_2',
          name: '初级',
          description: '掌握基本规则后的进阶练习',
          icon: '🌿',
          stars: 2,
          locked: false,
          progress: this.getLevelProgress('beginner_2')
        },
        {
          id: 'intermediate_1',
          name: '中级',
          description: '提升战术和策略思维',
          icon: '🌳',
          stars: 3,
          locked: this.isLevelLocked('intermediate_1'),
          progress: this.getLevelProgress('intermediate_1'),
          requirement: '完成初级练习'
        },
        {
          id: 'advanced_1',
          name: '高级',
          description: '挑战复杂的围棋问题',
          icon: '🏆',
          stars: 4,
          locked: this.isLevelLocked('advanced_1'),
          progress: this.getLevelProgress('advanced_1'),
          requirement: '完成中级练习'
        }
      ]

      this.setData({ levels: mockLevels })

    } catch (error) {
      console.error('加载等级信息失败:', error)
      throw error
    }
  },

  /**
   * 加载题目类型
   */
  async loadQuestionTypes() {
    try {
      const questionTypes = QUESTION_CATEGORIES.map(category => ({
        id: category.id,
        name: category.name,
        icon: category.icon,
        selected: true
      }))

      this.setData({ questionTypes })
      this.updateRandomSettings()

    } catch (error) {
      console.error('加载题目类型失败:', error)
      throw error
    }
  },

  /**
   * 加载最近练习记录
   */
  async loadRecentHistory() {
    try {
      const history = this.getRecentHistory(5)
      this.setData({ recentHistory: history })

    } catch (error) {
      console.error('加载练习记录失败:', error)
      throw error
    }
  },

  /**
   * 加载每日挑战
   */
  async loadDailyChallenge() {
    try {
      const challenge = this.getDailyChallenge()
      this.setData({ dailyChallenge: challenge })

    } catch (error) {
      console.error('加载每日挑战失败:', error)
      throw error
    }
  },

  /**
   * 切换练习模式
   */
  switchMode(e: any) {
    const mode = e.currentTarget.dataset.mode
    this.setData({ practiceMode: mode })
  },

  /**
   * 选择分类练习
   */
  selectCategory(e: any) {
    const categoryId = e.currentTarget.dataset.id
    const category = this.data.categories.find(item => item.id === categoryId)

    if (!category) return

    wx.navigateTo({
      url: `/pages/practice-questions/index?mode=category&categoryId=${categoryId}&categoryName=${encodeURIComponent(category.name)}`
    })
  },

  /**
   * 选择等级练习
   */
  selectLevel(e: any) {
    const levelId = e.currentTarget.dataset.id
    const level = this.data.levels.find(item => item.id === levelId)

    if (!level) return

    if (level.locked) {
      wx.showToast({
        title: level.requirement || '该等级尚未解锁',
        icon: 'none'
      })
      return
    }

    wx.navigateTo({
      url: `/pages/practice-questions/index?mode=level&levelId=${levelId}&levelName=${encodeURIComponent(level.name)}`
    })
  },

  /**
   * 设置题目数量
   */
  setQuantity(e: any) {
    const count = parseInt(e.currentTarget.dataset.count)
    this.setData({
      'randomSettings.count': count
    })
  },

  /**
   * 最低难度变化
   */
  onMinDifficultyChange(e: any) {
    const minDifficulty = this.data.difficultyOptions[e.detail.value].id
    let maxDifficulty = this.data.randomSettings.maxDifficulty

    // 确保最低难度不高于最高难度
    const difficultyOrder: QuestionDifficulty[] = ['beginner', 'intermediate', 'advanced', 'expert']
    const minIndex = difficultyOrder.indexOf(minDifficulty)
    const maxIndex = difficultyOrder.indexOf(maxDifficulty)

    if (minIndex > maxIndex) {
      maxDifficulty = minDifficulty
    }

    this.setData({
      'randomSettings.minDifficulty': minDifficulty,
      'randomSettings.maxDifficulty': maxDifficulty
    })
  },

  /**
   * 最高难度变化
   */
  onMaxDifficultyChange(e: any) {
    const maxDifficulty = this.data.difficultyOptions[e.detail.value].id
    let minDifficulty = this.data.randomSettings.minDifficulty

    // 确保最高难度不低于最低难度
    const difficultyOrder: QuestionDifficulty[] = ['beginner', 'intermediate', 'advanced', 'expert']
    const minIndex = difficultyOrder.indexOf(minDifficulty)
    const maxIndex = difficultyOrder.indexOf(maxDifficulty)

    if (maxIndex < minIndex) {
      minDifficulty = maxDifficulty
    }

    this.setData({
      'randomSettings.minDifficulty': minDifficulty,
      'randomSettings.maxDifficulty': maxDifficulty
    })
  },

  /**
   * 切换题型选择
   */
  toggleType(e: any) {
    const typeId = e.currentTarget.dataset.id
    const questionTypes = this.data.questionTypes.map(item => {
      if (item.id === typeId) {
        return { ...item, selected: !item.selected }
      }
      return item
    })

    this.setData({ questionTypes })
    this.updateRandomSettings()
  },

  /**
   * 更新随机练习设置
   */
  updateRandomSettings() {
    const selectedTypes = this.data.questionTypes
      .filter(item => item.selected)
      .map(item => item.id)

    this.setData({
      'randomSettings.selectedTypes': selectedTypes
    })
    this.checkRandomSettings()
  },

  /**
   * 检查随机练习设置
   */
  checkRandomSettings() {
    const { selectedTypes } = this.data.randomSettings
    const canStart = selectedTypes.length > 0

    this.setData({ canStartRandom: canStart })
  },

  /**
   * 开始随机练习
   */
  startRandomPractice() {
    if (!this.data.canStartRandom) return

    const { randomSettings } = this.data
    const params = `mode=random&count=${randomSettings.count}&minDifficulty=${randomSettings.minDifficulty}&maxDifficulty=${randomSettings.maxDifficulty}&types=${randomSettings.selectedTypes.join(',')}`

    wx.navigateTo({
      url: `/pages/practice-questions/index?${params}`
    })
  },

  /**
   * 查看全部历史
   */
  viewAllHistory() {
    wx.navigateTo({
      url: '/pages/practice-history/index'
    })
  },

  /**
   * 复习练习
   */
  reviewPractice(e: any) {
    const practiceId = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/practice-review/index?id=${practiceId}`
    })
  },

  /**
   * 开始每日挑战
   */
  startChallenge() {
    if (!this.data.dailyChallenge || this.data.dailyChallenge.completed) return

    wx.navigateTo({
      url: '/pages/practice-questions/index?mode=challenge'
    })
  },

  /**
   * 显示统计信息
   */
  async showStats() {
    try {
      wx.showLoading({ title: '加载中...' })

      const stats = this.getPracticeStats()
      this.setData({
        practiceStats: stats,
        showStatsModal: true
      })

      wx.hideLoading()

      // 绘制图表
      setTimeout(() => {
        this.drawChart()
      }, 100)

    } catch (error) {
      console.error('加载统计数据失败:', error)
      wx.hideLoading()
      wx.showToast({
        title: '加载失败',
        icon: 'error'
      })
    }
  },

  /**
   * 关闭统计弹窗
   */
  closeStatsModal() {
    this.setData({ showStatsModal: false })
  },

  /**
   * 绘制统计图表
   */
  drawChart() {
    const ctx = wx.createCanvasContext('practiceChart', this)
    const { practiceStats } = this.data

    if (!practiceStats || !practiceStats.dailyData || practiceStats.dailyData.length === 0) {
      return
    }

    // 画布尺寸
    const canvasWidth = 300
    const canvasHeight = 150
    const padding = 20
    const chartWidth = canvasWidth - 2 * padding
    const chartHeight = canvasHeight - 2 * padding

    // 清空画布
    ctx.clearRect(0, 0, canvasWidth, canvasHeight)

    // 绘制背景
    ctx.setFillStyle('#f8f9fa')
    ctx.fillRect(0, 0, canvasWidth, canvasHeight)

    // 数据处理
    const data = practiceStats.dailyData
    const maxValue = Math.max(...data.map(item => item.count))
    const stepX = chartWidth / (data.length - 1)

    // 绘制网格线
    ctx.setStrokeStyle('#e9ecef')
    ctx.setLineWidth(1)

    for (let i = 0; i <= 4; i++) {
      const y = padding + (chartHeight / 4) * i
      ctx.beginPath()
      ctx.moveTo(padding, y)
      ctx.lineTo(canvasWidth - padding, y)
      ctx.stroke()
    }

    // 绘制折线
    ctx.setStrokeStyle('#2E8B57')
    ctx.setLineWidth(2)
    ctx.beginPath()

    data.forEach((item, index) => {
      const x = padding + stepX * index
      const y = padding + chartHeight - (item.count / maxValue) * chartHeight

      if (index === 0) {
        ctx.moveTo(x, y)
      } else {
        ctx.lineTo(x, y)
      }
    })

    ctx.stroke()

    // 绘制数据点
    ctx.setFillStyle('#2E8B57')
    data.forEach((item, index) => {
      const x = padding + stepX * index
      const y = padding + chartHeight - (item.count / maxValue) * chartHeight

      ctx.beginPath()
      ctx.arc(x, y, 3, 0, 2 * Math.PI)
      ctx.fill()
    })

    ctx.draw()
  },

  // 调试功能：切换调试模式
  toggleDebugMode() {
    const showDebug = !this.data.showDebug
    this.setData({ showDebug })
    console.log('调试模式:', showDebug ? '开启' : '关闭')
    
    if (showDebug) {
      this.testDataLoading()
    }
  },

  // 调试功能：测试数据加载
  testDataLoading() {
    console.log('=== 开始数据加载测试 ===')
    
    try {
      // 测试题目数据
      const allQuestions = getAllQuestions()
      console.log('所有题目数量:', allQuestions.length)
      console.log('题目详情:', allQuestions)
      
      // 测试分类数据
      console.log('分类配置:', QUESTION_CATEGORIES)
      
      // 测试每个分类的题目
      QUESTION_CATEGORIES.forEach(category => {
        const questions = getQuestionsByCategory(category.id)
        console.log(`分类 ${category.name} (${category.id}):`, questions.length, '题')
        questions.forEach(q => {
          console.log(`  - ${q.id}: ${q.title}`)
        })
      })
      
      // 测试练习引擎
      console.log('练习引擎状态:')
      QUESTION_CATEGORIES.forEach(category => {
        const completedCount = this.getCompletedCount(category.id)
        const accuracy = this.getCategoryAccuracy(category.id)
        console.log(`  ${category.name}: 完成=${completedCount}题, 准确率=${accuracy}%`)
      })
      
      console.log('=== 数据加载测试完成 ===')
      
      wx.showToast({
        title: `找到${allQuestions.length}道题目`,
        icon: 'success'
      })
      
    } catch (error) {
      console.error('数据加载测试失败:', error)
      wx.showToast({
        title: '数据加载失败',
        icon: 'error'
      })
    }
  },

  // ========== COS引擎辅助方法 ==========

  /**
   * 获取分类完成数量
   */
  getCompletedCount(categoryId: string): number {
    try {
      const key = `practice_completed_${categoryId}`
      return wx.getStorageSync(key) || 0
    } catch (error) {
      return 0
    }
  },

  /**
   * 获取分类准确率
   */
  getCategoryAccuracy(categoryId: string): number {
    try {
      const key = `practice_accuracy_${categoryId}`
      return wx.getStorageSync(key) || 0
    } catch (error) {
      return 0
    }
  },

  /**
   * 获取等级进度
   */
  getLevelProgress(levelId: string): number {
    try {
      const key = `level_progress_${levelId}`
      return wx.getStorageSync(key) || 0
    } catch (error) {
      return 0
    }
  },

  /**
   * 检查等级是否锁定
   */
  isLevelLocked(levelId: string): boolean {
    try {
      // 简单的锁定逻辑：基于前置等级的完成度
      if (levelId === 'intermediate_1') {
        return this.getLevelProgress('beginner_2') < 80
      }
      if (levelId === 'advanced_1') {
        return this.getLevelProgress('intermediate_1') < 80
      }
      return false
    } catch (error) {
      return true
    }
  },

  /**
   * 获取最近练习记录
   */
  getRecentHistory(limit: number): PracticeHistory[] {
    try {
      const history = wx.getStorageSync('practice_history') || []
      return history.slice(0, limit)
    } catch (error) {
      return []
    }
  },

  /**
   * 获取每日挑战
   */
  getDailyChallenge(): DailyChallenge | null {
    try {
      const today = new Date().toDateString()
      const challenge = wx.getStorageSync('daily_challenge')
      
      if (challenge && challenge.date === today) {
        return challenge
      }
      
      // 生成新的每日挑战
      const newChallenge: DailyChallenge = {
        id: `challenge_${Date.now()}`,
        date: today,
        description: '完成3道不同类型的题目',
        current: 0,
        target: 3,
        reward: 50,
        completed: false,
        questions: []
      }
      
      wx.setStorageSync('daily_challenge', newChallenge)
      return newChallenge
    } catch (error) {
      return null
    }
  },

  /**
   * 获取练习统计
   */
  getPracticeStats(): PracticeStats | null {
    try {
      return wx.getStorageSync('practice_stats') || {
        totalPractices: 0,
        totalQuestions: 0,
        averageAccuracy: 0,
        totalScore: 0,
        typeBreakdown: [],
        dailyData: [],
        streakDays: 0,
        bestScore: 0
      }
    } catch (error) {
      return null
    }
  },

  /**
   * 手动同步数据
   */
  async manualSync() {
    if (!this.practiceEngine) {
      wx.showToast({
        title: '引擎未初始化',
        icon: 'error'
      })
      return
    }

    try {
      wx.showLoading({ title: '同步中...' })
      
      const result = await this.practiceEngine.syncData()
      
      wx.hideLoading()
      
      if (result.success) {
        wx.showToast({
          title: '同步成功',
          icon: 'success'
        })
        this.setData({ syncStatus: '已同步' })
        await this.updateStorageStats()
      } else {
        wx.showToast({
          title: result.message,
          icon: 'error'
        })
        this.setData({ syncStatus: '同步失败' })
      }
    } catch (error) {
      wx.hideLoading()
      console.error('手动同步失败:', error)
      wx.showToast({
        title: '同步异常',
        icon: 'error'
      })
      this.setData({ syncStatus: '同步异常' })
    }
  },

  /**
   * 切换COS模式
   */
  async toggleCOSMode() {
    const newCosEnabled = !this.data.cosEnabled
    
    try {
      wx.showLoading({ title: '切换中...' })
      
      // 销毁当前引擎
      if (this.practiceEngine) {
        this.practiceEngine.destroy()
      }
      
      // 更新配置
      this.setData({ cosEnabled: newCosEnabled })
      
      // 重新初始化引擎
      await this.initializePracticeEngine()
      
      wx.hideLoading()
      
      wx.showToast({
        title: newCosEnabled ? 'COS模式已开启' : '本地模式已开启',
        icon: 'success'
      })
      
    } catch (error) {
      wx.hideLoading()
      console.error('切换模式失败:', error)
      wx.showToast({
        title: '切换失败',
        icon: 'error'
      })
      // 恢复原状态
      this.setData({ cosEnabled: !newCosEnabled })
    }
  }
})