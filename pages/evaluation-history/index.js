// pages/evaluation-history/index.js
const { evaluationAPI } = require('../../utils/api')
const { formatDate, formatRelativeTime } = require('../../utils/common')

Page({
  data: {
    // 搜索和筛选
    searchKeyword: '',
    showFilter: false,
    timeRange: 'all',
    scoreRange: 'all',
    levelFilter: 'all',
    sortBy: 'date',

    // 统计数据
    totalEvaluations: 0,
    averageScore: 0,
    currentLevel: '未评定',

    // 列表数据
    evaluationList: [],
    page: 1,
    limit: 10,
    hasMore: true,
    loading: false
  },

  onLoad() {
    this.loadStatistics()
    this.loadEvaluationList()
  },

  onShow() {
    // 从详情页返回时刷新列表
    this.refreshList()
  },

  onPullDownRefresh() {
    this.refreshList()
  },

  onReachBottom() {
    this.loadMore()
  },

  // 加载统计数据
  async loadStatistics() {
    try {
      const stats = await evaluationAPI.getStatistics()
      this.setData({
        totalEvaluations: stats.totalCount,
        averageScore: stats.averageScore.toFixed(1),
        currentLevel: stats.currentLevel
      })
    } catch (error) {
      console.error('加载统计数据失败:', error)
    }
  },

  // 加载评测列表
  async loadEvaluationList(isRefresh = false) {
    if (this.data.loading) return

    this.setData({ loading: true })

    try {
      const {
        searchKeyword,
        timeRange,
        scoreRange,
        levelFilter,
        sortBy,
        page,
        limit
      } = this.data

      const params = {
        page: isRefresh ? 1 : page,
        limit,
        keyword: searchKeyword,
        timeRange,
        scoreRange,
        levelFilter,
        sortBy
      }

      const result = await evaluationAPI.getEvaluationList(params)

      const formattedList = result.list.map(item => ({
        ...item,
        createdAt: formatRelativeTime(item.createdAt),
        scoreLevel: this.getScoreLevel(item.score),
        tags: this.generateTags(item)
      }))

      this.setData({
        evaluationList: isRefresh ? formattedList : [...this.data.evaluationList, ...formattedList],
        page: isRefresh ? 2 : page + 1,
        hasMore: result.hasMore,
        loading: false
      })

      if (isRefresh) {
        wx.stopPullDownRefresh()
      }
    } catch (error) {
      console.error('加载评测列表失败:', error)
      this.setData({ loading: false })

      if (isRefresh) {
        wx.stopPullDownRefresh()
      }

      wx.showToast({
        title: '加载失败',
        icon: 'none'
      })
    }
  },

  // 刷新列表
  refreshList() {
    this.setData({
      page: 1,
      hasMore: true,
      evaluationList: []
    })
    this.loadEvaluationList(true)
    this.loadStatistics()
  },

  // 加载更多
  loadMore() {
    if (this.data.hasMore && !this.data.loading) {
      this.loadEvaluationList()
    }
  },

  // 搜索输入
  onSearchInput(e) {
    const keyword = e.detail.value
    this.setData({ searchKeyword: keyword })

    // 防抖搜索
    clearTimeout(this.searchTimer)
    this.searchTimer = setTimeout(() => {
      this.refreshList()
    }, 500)
  },

  // 显示筛选弹窗
  showFilterModal() {
    this.setData({ showFilter: true })
  },

  // 隐藏筛选弹窗
  hideFilterModal() {
    this.setData({ showFilter: false })
  },

  // 设置时间范围
  setTimeRange(e) {
    const range = e.currentTarget.dataset.range
    this.setData({ timeRange: range })
  },

  // 设置评分范围
  setScoreRange(e) {
    const range = e.currentTarget.dataset.range
    this.setData({ scoreRange: range })
  },

  // 设置水平筛选
  setLevelFilter(e) {
    const level = e.currentTarget.dataset.level
    this.setData({ levelFilter: level })
  },

  // 设置排序方式
  setSortBy(e) {
    const sort = e.currentTarget.dataset.sort
    this.setData({ sortBy: sort })
    this.refreshList()
  },

  // 重置筛选条件
  resetFilter() {
    this.setData({
      timeRange: 'all',
      scoreRange: 'all',
      levelFilter: 'all'
    })
  },

  // 应用筛选条件
  applyFilter() {
    this.hideFilterModal()
    this.refreshList()
  },

  // 查看详情
  viewDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/evaluation-detail/index?id=${id}`
    })
  },

  // 跳转到拍照分析
  goToCamera() {
    wx.switchTab({
      url: '/pages/camera-analysis/index'
    })
  },

  // 获取评分等级
  getScoreLevel(score) {
    if (score >= 80) return 'high'
    if (score >= 60) return 'medium'
    return 'low'
  },

  // 生成标签
  generateTags(evaluation) {
    const tags = []

    // 根据评分添加标签
    if (evaluation.score >= 90) {
      tags.push('优秀')
    } else if (evaluation.score >= 80) {
      tags.push('良好')
    } else if (evaluation.score >= 60) {
      tags.push('及格')
    } else {
      tags.push('需改进')
    }

    // 根据分析结果添加标签
    if (evaluation.analysisResult) {
      const { mistakes, strengths } = evaluation.analysisResult

      if (mistakes && mistakes.length > 0) {
        const mainMistake = mistakes[0].type
        switch (mainMistake) {
        case 'opening':
          tags.push('布局待改进')
          break
        case 'middle_game':
          tags.push('中盘需加强')
          break
        case 'endgame':
          tags.push('官子要练习')
          break
        case 'life_death':
          tags.push('死活需提高')
          break
        }
      }

      if (strengths && strengths.length > 0) {
        const mainStrength = strengths[0].type
        switch (mainStrength) {
        case 'calculation':
          tags.push('计算力强')
          break
        case 'shape':
          tags.push('棋形好')
          break
        case 'fighting':
          tags.push('战斗力佳')
          break
        }
      }
    }

    return tags.slice(0, 3) // 最多显示3个标签
  },

  // 分享评测记录
  onShareAppMessage() {
    return {
      title: '我的围棋AI评测记录',
      path: '/pages/evaluation-history/index',
      imageUrl: '/images/share-history.png'
    }
  }
})
