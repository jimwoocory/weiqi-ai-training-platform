import { createStoreBehavior, storeBindings, pageStoreMixin } from '../../utils/store-helper'
import { userAPI, evaluationAPI, systemAPI } from '../../utils/api'
import { formatRelativeTime } from '../../utils/common'
import { UserInfo, Evaluation } from '../../types/index'

// 页面数据接口
interface PageData {
  // 用户信息
  userInfo: UserInfo | null
  isLogin: boolean

  // 统计数据
  stats: {
    totalEvaluations: number
    averageScore: number
    currentLevel: number
    rank: number
  }

  // 最近评测
  recentEvaluations: Evaluation[]

  // 系统信息
  announcement: string

  // 加载状态
  isLoading: boolean
  isRefreshing: boolean

  // 功能入口
  features: Array<{
    id: string
    title: string
    desc: string
    icon: string
    url: string
    badge?: string
  }>
}

Page({
  // 使用store绑定
  behaviors: [createStoreBehavior(storeBindings.user)],

  // 混入通用方法
  ...pageStoreMixin,

  data: {
    userInfo: null,
    isLogin: false,
    stats: {
      totalEvaluations: 0,
      averageScore: 0,
      currentLevel: 0,
      rank: 0
    },
    recentEvaluations: [],
    announcement: '',
    isLoading: true,
    isRefreshing: false,
    features: [
      {
        id: 'camera',
        title: '拍照分析',
        desc: '拍摄棋盘获取AI分析',
        icon: '/images/camera-icon.png',
        url: '/pages/camera-analysis/index'
      },
      {
        id: 'assessment',
        title: '水平评测',
        desc: '测试您的围棋水平',
        icon: '/images/assessment-icon.png',
        url: '/pages/level-assessment/index'
      },
      {
        id: 'history',
        title: '评测记录',
        desc: '查看历史分析记录',
        icon: '/images/history-icon.png',
        url: '/pages/evaluation-history/index'
      },
      {
        id: 'practice',
        title: '在线练习',
        desc: '围棋题库练习',
        icon: '/images/practice-icon.png',
        url: '/pages/practice/index',
        badge: 'NEW'
      }
    ]
  } as PageData,

  onLoad() {
    console.log('首页加载')
    this.initPage()
  },

  onShow() {
    console.log('首页显示')
    // 每次显示时刷新数据
    if (!this.data.isLoading) {
      this.refreshData()
    }
  },

  onPullDownRefresh() {
    console.log('下拉刷新')
    this.refreshData(true)
  },

  onReachBottom() {
    console.log('触底加载')
    // 可以在这里加载更多评测记录
  },

  // 初始化页面
  async initPage() {
    try {
      this.setData({ isLoading: true })

      // 并行加载数据
      await Promise.all([
        this.loadUserStats(),
        this.loadRecentEvaluations(),
        this.loadSystemConfig()
      ])

    } catch (error) {
      console.error('初始化页面失败:', error)
      this.showError('加载失败，请重试')
    } finally {
      this.setData({ isLoading: false })
      wx.stopPullDownRefresh()
    }
  },

  // 刷新数据
  async refreshData(isPullRefresh: boolean = false) {
    try {
      this.setData({ isRefreshing: true })

      await Promise.all([
        this.loadUserStats(),
        this.loadRecentEvaluations()
      ])

      if (isPullRefresh) {
        this.showSuccess('刷新成功')
      }

    } catch (error) {
      console.error('刷新数据失败:', error)
      this.showError('刷新失败')
    } finally {
      this.setData({ isRefreshing: false })
      wx.stopPullDownRefresh()
    }
  },

  // 加载用户统计
  async loadUserStats() {
    if (!this.data.isLogin) return

    try {
      const response = await userAPI.getUserStats()
      this.setData({
        stats: response.data
      })
    } catch (error) {
      console.error('加载用户统计失败:', error)
    }
  },

  // 加载最近评测
  async loadRecentEvaluations() {
    if (!this.data.isLogin) return

    try {
      const response = await evaluationAPI.getEvaluations({
        page: 1,
        pageSize: 5
      })

      // 格式化时间
      const evaluations = response.data.list.map(item => ({
        ...item,
        createdAtFormatted: formatRelativeTime(item.createdAt)
      }))

      this.setData({
        recentEvaluations: evaluations
      })
    } catch (error) {
      console.error('加载最近评测失败:', error)
    }
  },

  // 加载系统配置
  async loadSystemConfig() {
    try {
      const response = await systemAPI.getConfig()
      this.setData({
        announcement: response.data.announcement || ''
      })
    } catch (error) {
      console.error('加载系统配置失败:', error)
    }
  },

  // 功能入口点击
  onFeatureClick(e: WechatMiniprogram.BaseEvent) {
    const { id, url } = e.currentTarget.dataset

    console.log('点击功能:', id)

    // 某些功能需要登录
    if (['assessment', 'history'].includes(id) && !this.checkLogin()) {
      return
    }

    wx.navigateTo({
      url,
      fail: (error) => {
        console.error('页面跳转失败:', error)
        this.showError('页面跳转失败')
      }
    })
  },

  // 评测记录点击
  onEvaluationClick(e: WechatMiniprogram.BaseEvent) {
    const { id } = e.currentTarget.dataset

    wx.navigateTo({
      url: `/pages/evaluation-detail/index?id=${id}`,
      fail: (error) => {
        console.error('跳转评测详情失败:', error)
        this.showError('页面跳转失败')
      }
    })
  },

  // 查看更多评测
  onViewMoreEvaluations() {
    if (!this.checkLogin()) return

    wx.navigateTo({
      url: '/pages/evaluation-history/index'
    })
  },

  // 用户头像点击
  onAvatarClick() {
    if (this.data.isLogin) {
      wx.navigateTo({
        url: '/pages/profile/index'
      })
    } else {
      wx.navigateTo({
        url: '/pages/login/index'
      })
    }
  },

  // 公告点击
  onAnnouncementClick() {
    if (this.data.announcement) {
      wx.showModal({
        title: '系统公告',
        content: this.data.announcement,
        showCancel: false
      })
    }
  },

  // 快速开始
  onQuickStart() {
    if (!this.checkLogin()) return

    wx.showActionSheet({
      itemList: ['拍照分析', '手动输入', '水平评测'],
      success: (res) => {
        switch (res.tapIndex) {
        case 0:
          wx.navigateTo({ url: '/pages/camera-analysis/index' })
          break
        case 1:
          wx.navigateTo({ url: '/pages/manual-input/index' })
          break
        case 2:
          wx.navigateTo({ url: '/pages/level-assessment/index' })
          break
        }
      }
    })
  },

  // 分享页面
  onShareAppMessage() {
    return {
      title: '棋迹成长中心 - 专业的围棋AI评测平台',
      path: '/pages/home/index',
      imageUrl: '/images/share-home.png'
    }
  },

  onShareTimeline() {
    return {
      title: '棋迹成长中心 - 专业的围棋AI评测平台',
      imageUrl: '/images/share-home.png'
    }
  }
})
