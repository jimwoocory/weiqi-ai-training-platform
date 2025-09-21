// pages/profile/index.js
const { userAPI, evaluationAPI } = require('../../utils/api')
const { formatNumber } = require('../../utils/common')
const app = getApp()

Page({
  data: {
    userInfo: {},
    userStats: {
      totalEvaluations: 0,
      averageScore: 0,
      studyDays: 0,
      currentPoints: 0,
      nextLevelPoints: 1000,
      totalAchievements: 0
    },
    levelProgress: 0,
    recentAchievements: [],
    notificationEnabled: true,
    appVersion: '1.0.0',
    showLogoutModal: false
  },

  onLoad() {
    this.loadUserInfo()
    this.loadUserStats()
    this.loadRecentAchievements()
    this.loadSettings()
  },

  onShow() {
    // 每次显示页面时刷新数据
    this.loadUserStats()
  },

  // 加载用户信息
  async loadUserInfo() {
    try {
      const userInfo = await userAPI.getUserInfo()

      // 处理用户信息
      const processedUserInfo = {
        ...userInfo,
        levelIcon: this.getLevelIcon(userInfo.currentLevel)
      }

      this.setData({
        userInfo: processedUserInfo
      })
    } catch (error) {
      console.error('加载用户信息失败:', error)
      // 如果获取失败，尝试从本地存储获取
      const localUserInfo = wx.getStorageSync('userInfo')
      if (localUserInfo) {
        this.setData({
          userInfo: {
            ...localUserInfo,
            levelIcon: this.getLevelIcon(localUserInfo.currentLevel)
          }
        })
      }
    }
  },

  // 加载用户统计数据
  async loadUserStats() {
    try {
      const stats = await userAPI.getUserStats()

      // 计算等级进度
      const progress = stats.currentPoints / stats.nextLevelPoints * 100

      this.setData({
        userStats: {
          ...stats,
          averageScore: stats.averageScore.toFixed(1),
          studyDays: formatNumber(stats.studyDays)
        },
        levelProgress: Math.min(progress, 100)
      })
    } catch (error) {
      console.error('加载用户统计失败:', error)
    }
  },

  // 加载最近成就
  async loadRecentAchievements() {
    try {
      const achievements = await userAPI.getRecentAchievements(5)
      this.setData({
        recentAchievements: achievements
      })
    } catch (error) {
      console.error('加载最近成就失败:', error)
    }
  },

  // 加载设置
  loadSettings() {
    const notificationEnabled = wx.getStorageSync('notificationEnabled')
    this.setData({
      notificationEnabled: notificationEnabled !== false // 默认开启
    })
  },

  // 更换头像
  changeAvatar() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      maxDuration: 30,
      camera: 'back',
      success: (res) => {
        const tempFilePath = res.tempFiles[0].tempFilePath
        this.uploadAvatar(tempFilePath)
      },
      fail: (error) => {
        console.error('选择图片失败:', error)
      }
    })
  },

  // 上传头像
  async uploadAvatar(filePath) {
    try {
      wx.showLoading({ title: '上传中...' })

      const result = await userAPI.uploadAvatar(filePath)

      // 更新本地用户信息
      const updatedUserInfo = {
        ...this.data.userInfo,
        avatar: result.avatarUrl
      }

      this.setData({
        userInfo: updatedUserInfo
      })

      // 更新本地存储
      wx.setStorageSync('userInfo', updatedUserInfo)

      wx.hideLoading()
      wx.showToast({
        title: '头像更新成功',
        icon: 'success'
      })

    } catch (error) {
      wx.hideLoading()
      wx.showToast({
        title: '上传失败',
        icon: 'none'
      })
      console.error('上传头像失败:', error)
    }
  },

  // 查看进度详情
  viewProgressDetail() {
    wx.navigateTo({
      url: '/pages/progress-detail/index'
    })
  },

  // 页面导航
  navigateTo(e) {
    const { url } = e.currentTarget.dataset
    wx.navigateTo({
      url
    })
  },

  // 切换通知设置
  async toggleNotification(e) {
    const enabled = e.detail.value

    try {
      // 更新服务器设置
      await userAPI.updateNotificationSettings({ enabled })

      // 更新本地设置
      wx.setStorageSync('notificationEnabled', enabled)
      this.setData({
        notificationEnabled: enabled
      })

      wx.showToast({
        title: enabled ? '通知已开启' : '通知已关闭',
        icon: 'success'
      })

    } catch (error) {
      console.error('更新通知设置失败:', error)
      // 恢复开关状态
      this.setData({
        notificationEnabled: !enabled
      })
      wx.showToast({
        title: '设置失败',
        icon: 'none'
      })
    }
  },

  // 显示退出确认
  showLogoutConfirm() {
    this.setData({
      showLogoutModal: true
    })
  },

  // 隐藏退出确认
  hideLogoutModal() {
    this.setData({
      showLogoutModal: false
    })
  },

  // 确认退出登录
  async confirmLogout() {
    try {
      wx.showLoading({ title: '退出中...' })

      // 调用退出登录接口
      await userAPI.logout()

      // 清除本地存储
      wx.clearStorageSync()

      // 清除全局用户信息
      app.globalData.userInfo = null
      app.globalData.token = null

      wx.hideLoading()

      // 跳转到登录页
      wx.reLaunch({
        url: '/pages/login/index'
      })

    } catch (error) {
      wx.hideLoading()
      console.error('退出登录失败:', error)

      // 即使接口失败也清除本地数据
      wx.clearStorageSync()
      app.globalData.userInfo = null
      app.globalData.token = null

      wx.reLaunch({
        url: '/pages/login/index'
      })
    }
  },

  // 获取等级图标
  getLevelIcon(level) {
    if (!level) return 'beginner'

    if (level.includes('段')) {
      return 'dan'
    } else if (level.includes('级')) {
      return 'kyu'
    } else {
      return 'beginner'
    }
  },

  // 分享个人资料
  onShareAppMessage() {
    const { userInfo, userStats } = this.data
    return {
      title: `我在围棋AI评测中已完成${userStats.totalEvaluations}次评测！`,
      path: '/pages/home/index',
      imageUrl: userInfo.avatar || '/images/share-profile.png'
    }
  },

  // 分享到朋友圈
  onShareTimeline() {
    const { userInfo, userStats } = this.data
    return {
      title: `围棋AI评测 - 我的当前水平：${userInfo.currentLevel}`,
      imageUrl: userInfo.avatar || '/images/share-profile.png'
    }
  }
})
