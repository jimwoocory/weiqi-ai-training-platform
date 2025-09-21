// pages/evaluation-detail/index.js
const { evaluationAPI, resourceAPI } = require('../../utils/api')
const { formatDate, formatRelativeTime } = require('../../utils/common')

Page({
  data: {
    evaluationId: '',
    evaluation: null,
    scoreLevel: 'medium',
    showAnalysis: true,
    currentMove: 0,
    totalMoves: 0,
    isAutoPlaying: false,
    recommendedResources: [],
    loading: true
  },

  onLoad(options) {
    const { id } = options
    if (!id) {
      wx.showToast({
        title: '参数错误',
        icon: 'none'
      })
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
      return
    }

    this.setData({ evaluationId: id })
    this.loadEvaluationDetail()
  },

  onShow() {
    // 设置分享信息
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    })
  },

  // 加载评测详情
  async loadEvaluationDetail() {
    try {
      this.setData({ loading: true })

      const evaluation = await evaluationAPI.getEvaluationDetail(this.data.evaluationId)

      // 处理数据
      const processedEvaluation = {
        ...evaluation,
        createdAt: formatDate(evaluation.createdAt),
        analysisResult: {
          ...evaluation.analysisResult,
          mistakes: evaluation.analysisResult.mistakes.map(mistake => ({
            ...mistake,
            severityText: this.getSeverityText(mistake.severity)
          })),
          strengths: evaluation.analysisResult.strengths.map(strength => ({
            ...strength,
            typeText: this.getStrengthTypeText(strength.type)
          })),
          suggestions: evaluation.analysisResult.suggestions.map(suggestion => ({
            ...suggestion,
            categoryText: this.getSuggestionCategoryText(suggestion.category)
          }))
        }
      }

      this.setData({
        evaluation: processedEvaluation,
        scoreLevel: this.getScoreLevel(evaluation.score),
        totalMoves: evaluation.boardData ? evaluation.boardData.moves.length : 0,
        loading: false
      })

      // 加载推荐资源
      this.loadRecommendedResources()

    } catch (error) {
      console.error('加载评测详情失败:', error)
      this.setData({ loading: false })

      wx.showToast({
        title: '加载失败',
        icon: 'none'
      })

      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
    }
  },

  // 加载推荐学习资源
  async loadRecommendedResources() {
    try {
      const { evaluation } = this.data
      if (!evaluation || !evaluation.analysisResult) return

      // 根据分析结果推荐资源
      const weaknesses = evaluation.analysisResult.mistakes.map(m => m.type)
      const resources = await resourceAPI.getRecommendedResources({
        level: evaluation.level,
        weaknesses,
        limit: 5
      })

      const processedResources = resources.map(resource => ({
        ...resource,
        typeText: this.getResourceTypeText(resource.type),
        difficultyText: this.getDifficultyText(resource.difficulty)
      }))

      this.setData({
        recommendedResources: processedResources
      })
    } catch (error) {
      console.error('加载推荐资源失败:', error)
    }
  },

  // 切换分析模式
  toggleAnalysisMode() {
    this.setData({
      showAnalysis: !this.data.showAnalysis
    })
  },

  // 重置棋盘
  resetBoard() {
    this.setData({
      currentMove: 0
    })
    this.updateBoardDisplay()
  },

  // 上一手
  previousMove() {
    const { currentMove } = this.data
    if (currentMove > 0) {
      this.setData({
        currentMove: currentMove - 1
      })
      this.updateBoardDisplay()
    }
  },

  // 下一手
  nextMove() {
    const { currentMove, totalMoves } = this.data
    if (currentMove < totalMoves) {
      this.setData({
        currentMove: currentMove + 1
      })
      this.updateBoardDisplay()
    }
  },

  // 自动播放
  autoPlay() {
    const { isAutoPlaying } = this.data

    if (isAutoPlaying) {
      // 停止自动播放
      clearInterval(this.autoPlayTimer)
      this.setData({ isAutoPlaying: false })
    } else {
      // 开始自动播放
      this.setData({ isAutoPlaying: true })
      this.autoPlayTimer = setInterval(() => {
        const { currentMove, totalMoves } = this.data
        if (currentMove >= totalMoves) {
          // 播放完毕，停止
          this.autoPlay()
        } else {
          this.nextMove()
        }
      }, 1000) // 每秒一手
    }
  },

  // 更新棋盘显示
  updateBoardDisplay() {
    // 通知棋盘组件更新显示
    const boardComponent = this.selectComponent('#go-board')
    if (boardComponent) {
      boardComponent.updateToMove(this.data.currentMove)
    }
  },

  // 选择手数
  onMoveSelect(e) {
    const { moveNumber } = e.detail
    this.setData({
      currentMove: moveNumber
    })
  },

  // 跳转到指定手数
  jumpToMove(e) {
    const { move } = e.currentTarget.dataset
    this.setData({
      currentMove: move
    })
    this.updateBoardDisplay()
  },

  // 处理建议操作
  handleSuggestionAction(e) {
    const { action } = e.currentTarget.dataset

    switch (action.type) {
    case 'practice':
      // 跳转到练习页面
      wx.navigateTo({
        url: `/pages/practice/index?type=${action.practiceType}`
      })
      break
    case 'tutorial':
      // 打开教程
      wx.navigateTo({
        url: `/pages/tutorial/index?id=${action.tutorialId}`
      })
      break
    case 'exercise':
      // 跳转到习题
      wx.navigateTo({
        url: `/pages/exercise/index?category=${action.category}`
      })
      break
    }
  },

  // 打开学习资源
  openResource(e) {
    const { resource } = e.currentTarget.dataset

    switch (resource.type) {
    case 'video':
      // 播放视频
      wx.navigateTo({
        url: `/pages/video-player/index?id=${resource.id}`
      })
      break
    case 'article':
      // 阅读文章
      wx.navigateTo({
        url: `/pages/article/index?id=${resource.id}`
      })
      break
    case 'exercise':
      // 做习题
      wx.navigateTo({
        url: `/pages/exercise/index?id=${resource.id}`
      })
      break
    }
  },

  // 分享评测
  shareEvaluation() {
    // 生成分享图片
    this.generateShareImage()
  },

  // 导出SGF
  async exportSGF() {
    try {
      wx.showLoading({ title: '导出中...' })

      const sgfData = await evaluationAPI.exportSGF(this.data.evaluationId)

      // 保存到本地
      const fs = wx.getFileSystemManager()
      const fileName = `evaluation_${this.data.evaluationId}.sgf`
      const filePath = `${wx.env.USER_DATA_PATH}/${fileName}`

      fs.writeFileSync(filePath, sgfData, 'utf8')

      wx.hideLoading()
      wx.showToast({
        title: '导出成功',
        icon: 'success'
      })

      // 分享文件
      wx.shareFileMessage({
        filePath,
        fileName
      })

    } catch (error) {
      wx.hideLoading()
      wx.showToast({
        title: '导出失败',
        icon: 'none'
      })
    }
  },

  // 开始新的分析
  startNewAnalysis() {
    wx.switchTab({
      url: '/pages/camera-analysis/index'
    })
  },

  // 生成分享图片
  async generateShareImage() {
    try {
      wx.showLoading({ title: '生成中...' })

      // 创建canvas绘制分享图
      const query = wx.createSelectorQuery()
      query.select('#share-canvas')
        .fields({ node: true, size: true })
        .exec((res) => {
          const canvas = res[0].node
          const ctx = canvas.getContext('2d')

          // 绘制分享图内容
          this.drawShareImage(ctx, canvas)
        })

    } catch (error) {
      wx.hideLoading()
      wx.showToast({
        title: '生成失败',
        icon: 'none'
      })
    }
  },

  // 绘制分享图
  drawShareImage(ctx, canvas) {
    const { evaluation } = this.data

    // 设置canvas尺寸
    canvas.width = 750
    canvas.height = 1000

    // 绘制背景
    ctx.fillStyle = '#f5f5f5'
    ctx.fillRect(0, 0, 750, 1000)

    // 绘制标题
    ctx.fillStyle = '#333'
    ctx.font = 'bold 36px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('围棋AI评测报告', 375, 80)

    // 绘制评分
    ctx.fillStyle = '#2E8B57'
    ctx.font = 'bold 72px sans-serif'
    ctx.fillText(`${evaluation.score}分`, 375, 180)

    // 绘制水平
    ctx.fillStyle = '#666'
    ctx.font = '28px sans-serif'
    ctx.fillText(evaluation.level, 375, 220)

    // 绘制棋盘缩略图（简化版）
    this.drawMiniBoard(ctx, 150, 280, 450, 450)

    // 绘制关键信息
    ctx.fillStyle = '#333'
    ctx.font = '24px sans-serif'
    ctx.textAlign = 'left'

    let y = 780
    ctx.fillText(`评测时间: ${evaluation.createdAt}`, 50, y)
    y += 40
    ctx.fillText(`胜率: ${evaluation.analysisResult.winRate}%`, 50, y)
    y += 40
    ctx.fillText(`失误: ${evaluation.analysisResult.mistakes.length}处`, 50, y)

    // 保存图片
    wx.canvasToTempFilePath({
      canvas,
      success: (res) => {
        wx.hideLoading()
        wx.previewImage({
          urls: [res.tempFilePath]
        })
      },
      fail: () => {
        wx.hideLoading()
        wx.showToast({
          title: '生成失败',
          icon: 'none'
        })
      }
    })
  },

  // 绘制迷你棋盘
  drawMiniBoard(ctx, x, y, width, height) {
    const gridSize = width / 18

    // 绘制棋盘背景
    ctx.fillStyle = '#DEB887'
    ctx.fillRect(x, y, width, height)

    // 绘制网格线
    ctx.strokeStyle = '#8B4513'
    ctx.lineWidth = 1

    for (let i = 0; i < 19; i++) {
      // 垂直线
      ctx.beginPath()
      ctx.moveTo(x + i * gridSize, y)
      ctx.lineTo(x + i * gridSize, y + height)
      ctx.stroke()

      // 水平线
      ctx.beginPath()
      ctx.moveTo(x, y + i * gridSize)
      ctx.lineTo(x + width, y + i * gridSize)
      ctx.stroke()
    }

    // 绘制星位
    const starPoints = [
      [3, 3], [9, 3], [15, 3],
      [3, 9], [9, 9], [15, 9],
      [3, 15], [9, 15], [15, 15]
    ]

    ctx.fillStyle = '#8B4513'
    starPoints.forEach(([sx, sy]) => {
      ctx.beginPath()
      ctx.arc(x + sx * gridSize, y + sy * gridSize, 3, 0, 2 * Math.PI)
      ctx.fill()
    })
  },

  // 获取评分等级
  getScoreLevel(score) {
    if (score >= 80) return 'high'
    if (score >= 60) return 'medium'
    return 'low'
  },

  // 获取失误严重程度文本
  getSeverityText(severity) {
    const map = {
      'critical': '严重失误',
      'major': '重大失误',
      'minor': '小失误'
    }
    return map[severity] || '失误'
  },

  // 获取优势类型文本
  getStrengthTypeText(type) {
    const map = {
      'calculation': '计算精准',
      'shape': '棋形优美',
      'timing': '时机把握',
      'fighting': '战斗力强'
    }
    return map[type] || '优秀表现'
  },

  // 获取建议分类文本
  getSuggestionCategoryText(category) {
    const map = {
      'opening': '布局',
      'middle_game': '中盘',
      'endgame': '官子',
      'life_death': '死活',
      'tesuji': '手筋'
    }
    return map[category] || '综合'
  },

  // 获取资源类型文本
  getResourceTypeText(type) {
    const map = {
      'video': '视频教程',
      'article': '图文教程',
      'exercise': '练习题'
    }
    return map[type] || '学习资源'
  },

  // 获取难度文本
  getDifficultyText(difficulty) {
    const map = {
      'beginner': '入门',
      'intermediate': '进阶',
      'advanced': '高级'
    }
    return map[difficulty] || '适中'
  },

  onUnload() {
    // 清理定时器
    if (this.autoPlayTimer) {
      clearInterval(this.autoPlayTimer)
    }
  },

  // 分享给朋友
  onShareAppMessage() {
    const { evaluation } = this.data
    return {
      title: `我的围棋评测得了${evaluation.score}分！`,
      path: `/pages/evaluation-detail/index?id=${this.data.evaluationId}`,
      imageUrl: '/images/share-evaluation.png'
    }
  },

  // 分享到朋友圈
  onShareTimeline() {
    const { evaluation } = this.data
    return {
      title: `围棋AI评测 - ${evaluation.score}分 ${evaluation.level}`,
      imageUrl: '/images/share-evaluation.png'
    }
  }
})
