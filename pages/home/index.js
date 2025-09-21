// pages/home/index.js
const app = getApp()

Page({
  data: {
    userInfo: {},
    roleText: '',
    institutionName: '',
    unreadCount: 0,
    todayDate: '',
    todayStats: [],
    recentActivities: []
  },

  onLoad() {
    console.log('首页加载')
    this.initPage()
  },

  onShow() {
    // 每次显示时刷新数据
    this.loadUserInfo()
    this.loadTodayStats()
    this.loadRecentActivities()
    this.loadUnreadCount()
  },

  // 初始化页面
  initPage() {
    this.setTodayDate()
    this.loadUserInfo()
  },

  // 设置今日日期
  setTodayDate() {
    const today = new Date()
    const dateStr = app.formatDate(today, 'MM月DD日')
    this.setData({
      todayDate: dateStr
    })
  },

  // 加载用户信息
  loadUserInfo() {
    const userInfo = app.getUserInfo()
    if (!userInfo) {
      // 未登录，跳转到登录页
      wx.reLaunch({
        url: '/pages/login/index'
      })
      return
    }

    const roleTextMap = {
      student: '学生',
      parent: '家长',
      teacher: '老师',
      admin: '管理员'
    }

    this.setData({
      userInfo: userInfo,
      roleText: roleTextMap[userInfo.role] || '用户',
      institutionName: userInfo.isGuest ? '演示机构' : '智慧围棋培训中心'
    })
  },

  // 加载今日数据
  async loadTodayStats() {
    const userRole = this.data.userInfo.role

    try {
      let stats = []

      if (userRole === 'student') {
        stats = [
          { key: 'practice', label: '练习题数', value: '12' },
          { key: 'accuracy', label: '正确率', value: '85%' },
          { key: 'time', label: '学习时长', value: '45分钟' },
          { key: 'rank', label: '当前段位', value: '5级' }
        ]
      } else if (userRole === 'parent') {
        stats = [
          { key: 'children', label: '孩子数量', value: '1' },
          { key: 'progress', label: '本周进步', value: '+2分' },
          { key: 'homework', label: '作业完成', value: '3/4' },
          { key: 'attendance', label: '出勤率', value: '95%' }
        ]
      } else if (userRole === 'teacher') {
        stats = [
          { key: 'students', label: '学生总数', value: '28' },
          { key: 'classes', label: '今日课程', value: '4' },
          { key: 'homework', label: '待批作业', value: '12' },
          { key: 'messages', label: '待回复消息', value: '5' }
        ]
      } else if (userRole === 'admin') {
        stats = [
          { key: 'students', label: '学生总数', value: '156' },
          { key: 'teachers', label: '教师数量', value: '8' },
          { key: 'revenue', label: '本月收入', value: '¥12.5万' },
          { key: 'satisfaction', label: '满意度', value: '98%' }
        ]
      }

      this.setData({ todayStats: stats })
    } catch (error) {
      console.error('加载今日数据失败:', error)
    }
  },

  // 加载最近活动
  async loadRecentActivities() {
    const userRole = this.data.userInfo.role

    try {
      let activities = []

      if (userRole === 'student') {
        activities = [
          {
            id: 1,
            icon: '/images/homework-icon.png',
            title: '作业提交成功',
            description: '死活题练习已提交，等待老师批改',
            time: '2小时前',
            status: 'pending',
            statusText: '待批改'
          },
          {
            id: 2,
            icon: '/images/test-icon.png',
            title: '水平测试完成',
            description: '本次测试得分85分，段位提升至5级',
            time: '昨天',
            status: 'completed',
            statusText: '已完成'
          }
        ]
      } else if (userRole === 'parent') {
        activities = [
          {
            id: 1,
            icon: '/images/report-icon.png',
            title: '学习报告生成',
            description: '小明本周学习报告已生成，进步明显',
            time: '1小时前',
            status: 'new',
            statusText: '新消息'
          },
          {
            id: 2,
            icon: '/images/teacher-icon.png',
            title: '老师点评',
            description: '张老师对小明的课堂表现给出了点评',
            time: '3小时前',
            status: 'completed',
            statusText: '已查看'
          }
        ]
      } else if (userRole === 'teacher') {
        activities = [
          {
            id: 1,
            icon: '/images/homework-icon.png',
            title: '新作业提交',
            description: '李小明提交了死活题练习作业',
            time: '30分钟前',
            status: 'pending',
            statusText: '待批改'
          },
          {
            id: 2,
            icon: '/images/class-icon.png',
            title: '课程安排提醒',
            description: '下午2点有初级班围棋课程',
            time: '1小时前',
            status: 'upcoming',
            statusText: '即将开始'
          }
        ]
      } else if (userRole === 'admin') {
        activities = [
          {
            id: 1,
            icon: '/images/user-icon.png',
            title: '新用户注册',
            description: '今日新增学生用户5名',
            time: '1小时前',
            status: 'new',
            statusText: '新增'
          },
          {
            id: 2,
            icon: '/images/payment-icon.png',
            title: '收费提醒',
            description: '本月学费收缴率达到95%',
            time: '2小时前',
            status: 'completed',
            statusText: '正常'
          }
        ]
      }

      this.setData({ recentActivities: activities })
    } catch (error) {
      console.error('加载最近活动失败:', error)
    }
  },

  // 加载未读消息数量
  async loadUnreadCount() {
    try {
      // 模拟数据
      const unreadCount = Math.floor(Math.random() * 10)
      this.setData({ unreadCount })
    } catch (error) {
      console.error('加载未读消息数量失败:', error)
    }
  },

  // 页面跳转
  goToPage(e) {
    const url = e.currentTarget.dataset.url
    if (url) {
      wx.navigateTo({
        url: url,
        fail: () => {
          wx.switchTab({
            url: url
          })
        }
      })
    }
  },

  // 跳转到通知页面
  goToNotifications() {
    wx.navigateTo({
      url: '/pages/notifications/index'
    })
  },

  // 跳转到登录页面
  goToLogin() {
    wx.reLaunch({
      url: '/pages/login/index'
    })
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadTodayStats()
    this.loadRecentActivities()
    this.loadUnreadCount()

    setTimeout(() => {
      wx.stopPullDownRefresh()
    }, 1000)
  }
})
