// pages/analytics/index.js
const { analyticsAPI } = require('../../utils/api')
const { formatDate, formatDateTime } = require('../../utils/common')
const { USER_ROLES } = require('../../utils/constants')

Page({
  data: {
    userRole: '',
    timeRange: 'month',

    // 学生数据
    studentStats: {
      totalPractices: 0,
      practiceChange: 0,
      averageAccuracy: 0,
      accuracyChange: 0,
      currentLevel: '',
      levelProgress: 0,
      studyTime: 0,
      timeChange: 0
    },

    // 老师数据
    teacherStats: {
      totalStudents: 0,
      studentChange: 0,
      totalClasses: 0,
      classChange: 0,
      pendingHomework: 0,
      homeworkChange: 0,
      averageRating: 0,
      ratingChange: 0
    },

    // 管理员数据
    adminStats: {
      totalUsers: 0,
      userChange: 0,
      totalRevenue: 0,
      revenueChange: 0,
      activeUsers: 0,
      activeChange: 0,
      retentionRate: 0,
      retentionChange: 0
    },

    // 图表数据
    trendData: [],
    abilityData: [],
    levelDistribution: [],
    revenueData: [],

    // 详细数据
    recentPractices: [],
    weaknessAnalysis: [],
    classPerformance: [],
    studentProgress: [],
    operationData: {},
    teacherRanking: [],

    // 选择器数据
    classOptions: [{ id: 'all', name: '全部班级' }],
    selectedClassIndex: 0,
    progressPeriods: ['本周', '本月', '本季度'],
    progressPeriodIndex: 1,
    rankingTypes: ['学生评分', '课程完成率', '活跃度'],
    rankingTypeIndex: 0,
    revenueType: 'monthly',

    // 自定义时间
    showCustomTimeModal: false,
    customTime: {
      startDate: '',
      endDate: ''
    },
    canConfirmCustomTime: false
  },

  onLoad(options) {
    this.initUserRole()
    this.loadAnalyticsData()
  },

  onShow() {
    this.refreshData()
  },

  onPullDownRefresh() {
    this.refreshData()
  },

  // 初始化用户角色
  initUserRole() {
    const userInfo = wx.getStorageSync('userInfo')
    this.setData({
      userRole: userInfo?.role || 'student'
    })
  },

  // 加载分析数据
  async loadAnalyticsData() {
    try {
      wx.showLoading({ title: '加载中...' })

      const { userRole, timeRange } = this.data

      switch (userRole) {
      case 'student':
        await this.loadStudentData()
        break
      case 'teacher':
        await this.loadTeacherData()
        break
      case 'admin':
        await this.loadAdminData()
        break
      }

      await this.loadChartData()

      wx.hideLoading()
    } catch (error) {
      console.error('加载分析数据失败:', error)
      wx.hideLoading()
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      })
    }
  },

  // 加载学生数据
  async loadStudentData() {
    try {
      const [stats, practices, weakness] = await Promise.all([
        analyticsAPI.getStudentStats(this.data.timeRange),
        analyticsAPI.getRecentPractices(5),
        analyticsAPI.getWeaknessAnalysis()
      ])

      this.setData({
        studentStats: stats,
        recentPractices: practices.map(item => ({
          ...item,
          date: formatDate(item.createdAt)
        })),
        weaknessAnalysis: weakness
      })
    } catch (error) {
      console.error('加载学生数据失败:', error)
    }
  },

  // 加载老师数据
  async loadTeacherData() {
    try {
      const [stats, classes, performance, progress] = await Promise.all([
        analyticsAPI.getTeacherStats(this.data.timeRange),
        analyticsAPI.getTeacherClasses(),
        analyticsAPI.getClassPerformance(),
        analyticsAPI.getStudentProgress(this.data.progressPeriods[this.data.progressPeriodIndex])
      ])

      this.setData({
        teacherStats: stats,
        classOptions: [{ id: 'all', name: '全部班级' }, ...classes],
        classPerformance: performance,
        studentProgress: progress
      })
    } catch (error) {
      console.error('加载老师数据失败:', error)
    }
  },

  // 加载管理员数据
  async loadAdminData() {
    try {
      const [stats, operation, ranking] = await Promise.all([
        analyticsAPI.getAdminStats(this.data.timeRange),
        analyticsAPI.getOperationData(this.data.timeRange),
        analyticsAPI.getTeacherRanking(this.data.rankingTypes[this.data.rankingTypeIndex])
      ])

      this.setData({
        adminStats: stats,
        operationData: operation,
        teacherRanking: ranking
      })
    } catch (error) {
      console.error('加载管理员数据失败:', error)
    }
  },

  // 加载图表数据
  async loadChartData() {
    try {
      const { userRole, timeRange } = this.data

      // 趋势图数据
      const trendData = await analyticsAPI.getTrendData(userRole, timeRange)
      this.setData({ trendData })
      this.drawTrendChart()

      // 根据角色加载不同图表
      if (userRole === 'student') {
        const abilityData = await analyticsAPI.getAbilityData()
        this.setData({ abilityData })
        this.drawAbilityChart()
      } else if (userRole === 'teacher' || userRole === 'admin') {
        const levelDistribution = await analyticsAPI.getLevelDistribution()
        this.setData({ levelDistribution })
        this.drawDistributionChart()
      }

      if (userRole === 'admin') {
        const revenueData = await analyticsAPI.getRevenueData(this.data.revenueType)
        this.setData({ revenueData })
        this.drawRevenueChart()
      }
    } catch (error) {
      console.error('加载图表数据失败:', error)
    }
  },

  // 刷新数据
  async refreshData() {
    try {
      await this.loadAnalyticsData()
      wx.stopPullDownRefresh()
    } catch (error) {
      console.error('刷新数据失败:', error)
      wx.stopPullDownRefresh()
    }
  },

  // 设置时间范围
  setTimeRange(e) {
    const range = e.currentTarget.dataset.range

    if (range === 'custom') {
      this.setData({ showCustomTimeModal: true })
      return
    }

    this.setData({ timeRange: range })
    this.loadAnalyticsData()
  },

  // 绘制趋势图
  drawTrendChart() {
    const ctx = wx.createCanvasContext('trendChart', this)
    const { trendData } = this.data

    if (!trendData || trendData.length === 0) return

    // 画布尺寸
    const canvasWidth = 320
    const canvasHeight = 200
    const padding = 40
    const chartWidth = canvasWidth - 2 * padding
    const chartHeight = canvasHeight - 2 * padding

    // 清空画布
    ctx.clearRect(0, 0, canvasWidth, canvasHeight)

    // 绘制背景
    ctx.fillStyle = '#f8f9fa'
    ctx.fillRect(0, 0, canvasWidth, canvasHeight)

    // 数据处理
    const maxPractice = Math.max(...trendData.map(item => item.practiceCount))
    const maxAccuracy = Math.max(...trendData.map(item => item.accuracy))
    const stepX = chartWidth / (trendData.length - 1)

    // 绘制网格线
    ctx.strokeStyle = '#e9ecef'
    ctx.lineWidth = 1

    for (let i = 0; i <= 4; i++) {
      const y = padding + (chartHeight / 4) * i
      ctx.beginPath()
      ctx.moveTo(padding, y)
      ctx.lineTo(canvasWidth - padding, y)
      ctx.stroke()
    }

    // 绘制练习次数折线
    ctx.strokeStyle = '#2E8B57'
    ctx.lineWidth = 3
    ctx.beginPath()

    trendData.forEach((item, index) => {
      const x = padding + stepX * index
      const y = padding + chartHeight - (item.practiceCount / maxPractice) * chartHeight

      if (index === 0) {
        ctx.moveTo(x, y)
      } else {
        ctx.lineTo(x, y)
      }
    })

    ctx.stroke()

    // 绘制正确率折线
    ctx.strokeStyle = '#1890ff'
    ctx.lineWidth = 3
    ctx.beginPath()

    trendData.forEach((item, index) => {
      const x = padding + stepX * index
      const y = padding + chartHeight - (item.accuracy / 100) * chartHeight

      if (index === 0) {
        ctx.moveTo(x, y)
      } else {
        ctx.lineTo(x, y)
      }
    })

    ctx.stroke()

    // 绘制数据点
    trendData.forEach((item, index) => {
      const x = padding + stepX * index

      // 练习次数点
      const practiceY = padding + chartHeight - (item.practiceCount / maxPractice) * chartHeight
      ctx.fillStyle = '#2E8B57'
      ctx.beginPath()
      ctx.arc(x, practiceY, 4, 0, 2 * Math.PI)
      ctx.fill()

      // 正确率点
      const accuracyY = padding + chartHeight - (item.accuracy / 100) * chartHeight
      ctx.fillStyle = '#1890ff'
      ctx.beginPath()
      ctx.arc(x, accuracyY, 4, 0, 2 * Math.PI)
      ctx.fill()
    })

    ctx.draw()
  },

  // 绘制能力雷达图
  drawAbilityChart() {
    const ctx = wx.createCanvasContext('abilityChart', this)
    const { abilityData } = this.data

    if (!abilityData || abilityData.length === 0) return

    // 画布尺寸
    const canvasWidth = 300
    const canvasHeight = 300
    const centerX = canvasWidth / 2
    const centerY = canvasHeight / 2
    const radius = 100

    // 清空画布
    ctx.clearRect(0, 0, canvasWidth, canvasHeight)

    // 绘制背景
    ctx.fillStyle = '#f8f9fa'
    ctx.fillRect(0, 0, canvasWidth, canvasHeight)

    // 绘制雷达网格
    ctx.strokeStyle = '#e9ecef'
    ctx.lineWidth = 1

    // 绘制同心圆
    for (let i = 1; i <= 5; i++) {
      ctx.beginPath()
      ctx.arc(centerX, centerY, (radius / 5) * i, 0, 2 * Math.PI)
      ctx.stroke()
    }

    // 绘制射线
    const angleStep = (2 * Math.PI) / abilityData.length

    for (let i = 0; i < abilityData.length; i++) {
      const angle = i * angleStep - Math.PI / 2
      const x = centerX + Math.cos(angle) * radius
      const y = centerY + Math.sin(angle) * radius

      ctx.beginPath()
      ctx.moveTo(centerX, centerY)
      ctx.lineTo(x, y)
      ctx.stroke()
    }

    // 绘制数据区域
    ctx.fillStyle = 'rgba(46, 139, 87, 0.3)'
    ctx.strokeStyle = '#2E8B57'
    ctx.lineWidth = 2
    ctx.beginPath()

    abilityData.forEach((item, index) => {
      const angle = index * angleStep - Math.PI / 2
      const distance = (item.score / 100) * radius
      const x = centerX + Math.cos(angle) * distance
      const y = centerY + Math.sin(angle) * distance

      if (index === 0) {
        ctx.moveTo(x, y)
      } else {
        ctx.lineTo(x, y)
      }
    })

    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    // 绘制数据点
    ctx.fillStyle = '#2E8B57'
    abilityData.forEach((item, index) => {
      const angle = index * angleStep - Math.PI / 2
      const distance = (item.score / 100) * radius
      const x = centerX + Math.cos(angle) * distance
      const y = centerY + Math.sin(angle) * distance

      ctx.beginPath()
      ctx.arc(x, y, 4, 0, 2 * Math.PI)
      ctx.fill()
    })

    ctx.draw()
  },

  // 绘制分布饼图
  drawDistributionChart() {
    const ctx = wx.createCanvasContext('distributionChart', this)
    const { levelDistribution } = this.data

    if (!levelDistribution || levelDistribution.length === 0) return

    // 画布尺寸
    const canvasWidth = 300
    const canvasHeight = 300
    const centerX = canvasWidth / 2
    const centerY = canvasHeight / 2
    const radius = 100

    // 清空画布
    ctx.clearRect(0, 0, canvasWidth, canvasHeight)

    // 绘制背景
    ctx.fillStyle = '#f8f9fa'
    ctx.fillRect(0, 0, canvasWidth, canvasHeight)

    // 计算总数
    const total = levelDistribution.reduce((sum, item) => sum + item.count, 0)

    // 绘制饼图
    let currentAngle = -Math.PI / 2

    levelDistribution.forEach((item, index) => {
      const sliceAngle = (item.count / total) * 2 * Math.PI

      ctx.fillStyle = item.color
      ctx.beginPath()
      ctx.moveTo(centerX, centerY)
      ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle)
      ctx.closePath()
      ctx.fill()

      // 绘制边框
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 2
      ctx.stroke()

      currentAngle += sliceAngle
    })

    ctx.draw()
  },

  // 绘制收入柱状图
  drawRevenueChart() {
    const ctx = wx.createCanvasContext('revenueChart', this)
    const { revenueData } = this.data

    if (!revenueData || revenueData.length === 0) return

    // 画布尺寸
    const canvasWidth = 320
    const canvasHeight = 200
    const padding = 40
    const chartWidth = canvasWidth - 2 * padding
    const chartHeight = canvasHeight - 2 * padding

    // 清空画布
    ctx.clearRect(0, 0, canvasWidth, canvasHeight)

    // 绘制背景
    ctx.fillStyle = '#f8f9fa'
    ctx.fillRect(0, 0, canvasWidth, canvasHeight)

    // 数据处理
    const maxRevenue = Math.max(...revenueData.map(item => item.amount))
    const barWidth = chartWidth / revenueData.length * 0.8
    const barSpacing = chartWidth / revenueData.length * 0.2

    // 绘制柱状图
    revenueData.forEach((item, index) => {
      const barHeight = (item.amount / maxRevenue) * chartHeight
      const x = padding + index * (barWidth + barSpacing) + barSpacing / 2
      const y = padding + chartHeight - barHeight

      // 绘制柱子
      ctx.fillStyle = '#2E8B57'
      ctx.fillRect(x, y, barWidth, barHeight)

      // 绘制数值
      ctx.fillStyle = '#333'
      ctx.font = '12px Arial'
      ctx.textAlign = 'center'
      ctx.fillText(item.amount.toString(), x + barWidth / 2, y - 5)
    })

    ctx.draw()
  },

  // 刷新能力数据
  async refreshAbilityData() {
    try {
      wx.showLoading({ title: '刷新中...' })

      const abilityData = await analyticsAPI.getAbilityData()
      this.setData({ abilityData })
      this.drawAbilityChart()

      wx.hideLoading()
      wx.showToast({
        title: '刷新成功',
        icon: 'success'
      })
    } catch (error) {
      console.error('刷新能力数据失败:', error)
      wx.hideLoading()
      wx.showToast({
        title: '刷新失败',
        icon: 'none'
      })
    }
  },

  // 班级选择变化
  async onClassChange(e) {
    const index = parseInt(e.detail.value)
    this.setData({ selectedClassIndex: index })

    try {
      const classId = this.data.classOptions[index].id
      const levelDistribution = await analyticsAPI.getLevelDistribution(classId)
      this.setData({ levelDistribution })
      this.drawDistributionChart()
    } catch (error) {
      console.error('加载班级分布数据失败:', error)
    }
  },

  // 进步周期变化
  async onProgressPeriodChange(e) {
    const index = parseInt(e.detail.value)
    this.setData({ progressPeriodIndex: index })

    try {
      const period = this.data.progressPeriods[index]
      const studentProgress = await analyticsAPI.getStudentProgress(period)
      this.setData({ studentProgress })
    } catch (error) {
      console.error('加载学生进步数据失败:', error)
    }
  },

  // 排行类型变化
  async onRankingTypeChange(e) {
    const index = parseInt(e.detail.value)
    this.setData({ rankingTypeIndex: index })

    try {
      const type = this.data.rankingTypes[index]
      const teacherRanking = await analyticsAPI.getTeacherRanking(type)
      this.setData({ teacherRanking })
    } catch (error) {
      console.error('加载教师排行数据失败:', error)
    }
  },

  // 设置收入类型
  async setRevenueType(e) {
    const type = e.currentTarget.dataset.type
    this.setData({ revenueType: type })

    try {
      const revenueData = await analyticsAPI.getRevenueData(type)
      this.setData({ revenueData })
      this.drawRevenueChart()
    } catch (error) {
      console.error('加载收入数据失败:', error)
    }
  },

  // 自定义时间相关方法
  closeCustomTimeModal() {
    this.setData({ showCustomTimeModal: false })
  },

  onStartDateChange(e) {
    this.setData({
      'customTime.startDate': e.detail.value
    })
    this.checkCanConfirmCustomTime()
  },

  onEndDateChange(e) {
    this.setData({
      'customTime.endDate': e.detail.value
    })
    this.checkCanConfirmCustomTime()
  },

  checkCanConfirmCustomTime() {
    const { startDate, endDate } = this.data.customTime
    const canConfirm = startDate && endDate && new Date(startDate) <= new Date(endDate)
    this.setData({ canConfirmCustomTime: canConfirm })
  },

  confirmCustomTime() {
    if (!this.data.canConfirmCustomTime) return

    this.setData({
      timeRange: 'custom',
      showCustomTimeModal: false
    })

    this.loadAnalyticsData()
  },

  // 导出报告
  exportReport() {
    wx.showActionSheet({
      itemList: ['导出PDF报告', '导出Excel数据', '分享报告'],
      success: (res) => {
        switch (res.tapIndex) {
        case 0:
          this.exportPDFReport()
          break
        case 1:
          this.exportExcelData()
          break
        case 2:
          this.shareReport()
          break
        }
      }
    })
  },

  // 导出PDF报告
  async exportPDFReport() {
    try {
      wx.showLoading({ title: '生成中...' })

      const reportData = await analyticsAPI.generateReport({
        type: 'pdf',
        role: this.data.userRole,
        timeRange: this.data.timeRange,
        customTime: this.data.customTime
      })

      wx.hideLoading()

      // 下载文件
      wx.downloadFile({
        url: reportData.downloadUrl,
        success: (res) => {
          wx.openDocument({
            filePath: res.tempFilePath,
            success: () => {
              wx.showToast({
                title: '报告已生成',
                icon: 'success'
              })
            }
          })
        }
      })
    } catch (error) {
      console.error('导出PDF报告失败:', error)
      wx.hideLoading()
      wx.showToast({
        title: '导出失败',
        icon: 'none'
      })
    }
  },

  // 导出Excel数据
  async exportExcelData() {
    try {
      wx.showLoading({ title: '生成中...' })

      const reportData = await analyticsAPI.generateReport({
        type: 'excel',
        role: this.data.userRole,
        timeRange: this.data.timeRange,
        customTime: this.data.customTime
      })

      wx.hideLoading()

      // 下载文件
      wx.downloadFile({
        url: reportData.downloadUrl,
        success: () => {
          wx.showToast({
            title: '数据已导出',
            icon: 'success'
          })
        }
      })
    } catch (error) {
      console.error('导出Excel数据失败:', error)
      wx.hideLoading()
      wx.showToast({
        title: '导出失败',
        icon: 'none'
      })
    }
  },

  // 分享报告
  shareReport() {
    wx.showShareMenu({
      withShareTicket: true,
      success: () => {
        wx.showToast({
          title: '请选择分享方式',
          icon: 'none'
        })
      }
    })
  },

  // 查看全部练习
  viewAllPractices() {
    wx.navigateTo({
      url: '/pages/practice-history/index'
    })
  },

  // 生成弱项报告
  async generateWeaknessReport() {
    try {
      wx.showLoading({ title: '生成中...' })

      const report = await analyticsAPI.generateWeaknessReport()

      wx.hideLoading()
      wx.navigateTo({
        url: `/pages/weakness-report/index?reportId=${report.id}`
      })
    } catch (error) {
      console.error('生成弱项报告失败:', error)
      wx.hideLoading()
      wx.showToast({
        title: '生成失败',
        icon: 'none'
      })
    }
  },

  // 生成班级报告
  async generateClassReport() {
    try {
      wx.showLoading({ title: '生成中...' })

      const report = await analyticsAPI.generateClassReport()

      wx.hideLoading()
      wx.navigateTo({
        url: `/pages/class-report/index?reportId=${report.id}`
      })
    } catch (error) {
      console.error('生成班级报告失败:', error)
      wx.hideLoading()
      wx.showToast({
        title: '生成失败',
        icon: 'none'
      })
    }
  },

  // 生成运营报告
  async generateOperationReport() {
    try {
      wx.showLoading({ title: '生成中...' })

      const report = await analyticsAPI.generateOperationReport()

      wx.hideLoading()
      wx.navigateTo({
        url: `/pages/operation-report/index?reportId=${report.id}`
      })
    } catch (error) {
      console.error('生成运营报告失败:', error)
      wx.hideLoading()
      wx.showToast({
        title: '生成失败',
        icon: 'none'
      })
    }
  }
})
