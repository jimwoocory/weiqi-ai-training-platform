// pages/teaching-management/index.js
const app = getApp()

Page({
  data: {
    stats: {
      totalClasses: 0,
      totalStudents: 0,
      pendingHomework: 0,
      todayClasses: 0
    },
    todayClasses: [],
    pendingTasks: [],
    showCalendarModal: false
  },

  onLoad() {
    console.log('教学管理页面加载')
    this.checkTeacherAuth()
    this.loadStats()
    this.loadTodayClasses()
    this.loadPendingTasks()
  },

  onShow() {
    // 刷新数据
    this.loadStats()
    this.loadTodayClasses()
    this.loadPendingTasks()
  },

  // 检查教师权限
  checkTeacherAuth() {
    const userInfo = app.globalData.userInfo
    if (userInfo.role !== 'teacher' && userInfo.role !== 'admin') {
      wx.showModal({
        title: '权限不足',
        content: '只有教师和管理员可以访问教学管理功能',
        showCancel: false,
        success: () => {
          wx.navigateBack()
        }
      })
    }
  },

  // 加载统计数据
  loadStats() {
    // 模拟统计数据
    const stats = {
      totalClasses: 3,
      totalStudents: 25,
      pendingHomework: 8,
      todayClasses: 3
    }

    this.setData({ stats })
  },

  // 加载今日课程
  loadTodayClasses() {
    // 模拟今日课程数据
    const todayClasses = [
      {
        id: 1,
        className: '初级班A组',
        description: '基础死活练习',
        startTime: '09:00',
        duration: 90,
        status: 'completed',
        statusText: '已结束',
        studentCount: 8,
        students: [
          { id: 1, avatar: '/images/student1.png' },
          { id: 2, avatar: '/images/student2.png' },
          { id: 3, avatar: '/images/student3.png' }
        ]
      },
      {
        id: 2,
        className: '中级班B组',
        description: '定式学习与应用',
        startTime: '14:00',
        duration: 90,
        status: 'ongoing',
        statusText: '进行中',
        studentCount: 10,
        students: [
          { id: 4, avatar: '/images/student4.png' },
          { id: 5, avatar: '/images/student5.png' }
        ]
      },
      {
        id: 3,
        className: '高级班C组',
        description: '复盘分析课',
        startTime: '19:00',
        duration: 120,
        status: 'upcoming',
        statusText: '即将开始',
        studentCount: 7,
        students: [
          { id: 6, avatar: '/images/student6.png' },
          { id: 7, avatar: '/images/student7.png' }
        ]
      }
    ]

    this.setData({ todayClasses })
  },

  // 加载待处理事项
  loadPendingTasks() {
    // 模拟待处理事项
    const pendingTasks = [
      {
        id: 1,
        title: '批改作业',
        description: '初级班A组死活题作业 - 8份待批改',
        icon: '/images/homework-pending.png',
        priority: 'high',
        timeText: '2小时前',
        type: 'homework'
      },
      {
        id: 2,
        title: '家长沟通',
        description: '小明家长询问学习进度',
        icon: '/images/parent-message.png',
        priority: 'medium',
        timeText: '1天前',
        type: 'communication'
      },
      {
        id: 3,
        title: '课程准备',
        description: '明天中级班课件需要更新',
        icon: '/images/courseware-update.png',
        priority: 'medium',
        timeText: '明天',
        type: 'preparation'
      },
      {
        id: 4,
        title: '补课安排',
        description: '小红请假需要安排补课',
        icon: '/images/makeup-class.png',
        priority: 'low',
        timeText: '3天前',
        type: 'makeup'
      }
    ]

    this.setData({ pendingTasks })
  },

  // 跳转到课程列表
  goToClasses() {
    wx.navigateTo({
      url: '/pages/class-list/index'
    })
  },

  // 跳转到学生管理
  goToStudents() {
    wx.navigateTo({
      url: '/pages/student-management/index'
    })
  },

  // 跳转到作业管理
  goToHomework() {
    wx.navigateTo({
      url: '/pages/homework-management/index'
    })
  },

  // 跳转到课程安排
  goToSchedule() {
    wx.navigateTo({
      url: '/pages/class-schedule/index'
    })
  },

  // 跳转到上课记录
  goToClassRecord() {
    wx.navigateTo({
      url: '/pages/class-record/index'
    })
  },

  // 跳转到考勤管理
  goToAttendance() {
    wx.navigateTo({
      url: '/pages/attendance-management/index'
    })
  },

  // 跳转到补课安排
  goToMakeupClass() {
    wx.navigateTo({
      url: '/pages/makeup-class/index'
    })
  },

  // 跳转到学生档案
  goToStudentList() {
    wx.navigateTo({
      url: '/pages/student-list/index'
    })
  },

  // 跳转到学习进度
  goToProgress() {
    wx.navigateTo({
      url: '/pages/learning-progress/index'
    })
  },

  // 跳转到水平评估
  goToAssessment() {
    wx.navigateTo({
      url: '/pages/student-assessment/index'
    })
  },

  // 跳转到家长沟通
  goToParentCommunication() {
    wx.navigateTo({
      url: '/pages/parent-communication/index'
    })
  },

  // 跳转到作业管理
  goToHomeworkManage() {
    wx.navigateTo({
      url: '/pages/homework-manage/index'
    })
  },

  // 跳转到题库管理
  goToQuestionBank() {
    wx.navigateTo({
      url: '/pages/question-bank/index'
    })
  },

  // 跳转到课件资料
  goToCourseware() {
    wx.navigateTo({
      url: '/pages/courseware-manage/index'
    })
  },

  // 跳转到对局记录
  goToGameRecord() {
    wx.navigateTo({
      url: '/pages/game-record/index'
    })
  },

  // 进入课堂
  enterClass(e) {
    const classInfo = e.currentTarget.dataset.class
    wx.navigateTo({
      url: `/pages/classroom/index?classId=${classInfo.id}`
    })
  },

  // 开始上课
  startClass(e) {
    e.stopPropagation()
    const classId = e.currentTarget.dataset.id

    wx.showModal({
      title: '开始上课',
      content: '确定要开始这节课吗？',
      success: (res) => {
        if (res.confirm) {
          wx.navigateTo({
            url: `/pages/classroom/index?classId=${classId}&action=start`
          })
        }
      }
    })
  },

  // 继续上课
  continueClass(e) {
    e.stopPropagation()
    const classId = e.currentTarget.dataset.id

    wx.navigateTo({
      url: `/pages/classroom/index?classId=${classId}&action=continue`
    })
  },

  // 处理待办事项
  handleTask(e) {
    const task = e.currentTarget.dataset.task

    switch (task.type) {
    case 'homework':
      wx.navigateTo({
        url: '/pages/homework-review/index'
      })
      break
    case 'communication':
      wx.navigateTo({
        url: '/pages/communication/index'
      })
      break
    case 'preparation':
      wx.navigateTo({
        url: '/pages/courseware-manage/index'
      })
      break
    case 'makeup':
      wx.navigateTo({
        url: '/pages/makeup-class/index'
      })
      break
    }
  },

  // 快速处理
  quickHandle(e) {
    e.stopPropagation()
    const task = e.currentTarget.dataset.task

    wx.showActionSheet({
      itemList: ['立即处理', '稍后提醒', '标记完成'],
      success: (res) => {
        switch (res.tapIndex) {
        case 0:
          this.handleTask(e)
          break
        case 1:
          this.setReminder(task)
          break
        case 2:
          this.markCompleted(task)
          break
        }
      }
    })
  },

  // 设置提醒
  setReminder(task) {
    wx.showToast({
      title: '已设置提醒',
      icon: 'success'
    })
  },

  // 标记完成
  markCompleted(task) {
    const pendingTasks = this.data.pendingTasks.filter(item => item.id !== task.id)
    this.setData({ pendingTasks })

    wx.showToast({
      title: '已标记完成',
      icon: 'success'
    })
  },

  // 新建课程
  createClass() {
    wx.navigateTo({
      url: '/pages/class-create/index'
    })
  },

  // 布置作业
  assignHomework() {
    wx.navigateTo({
      url: '/pages/homework-assign/index'
    })
  },

  // 考勤打卡
  recordAttendance() {
    wx.navigateTo({
      url: '/pages/attendance-record/index'
    })
  },

  // 发送通知
  sendNotification() {
    wx.navigateTo({
      url: '/pages/notification-send/index'
    })
  },

  // 显示日历
  showCalendar() {
    this.setData({ showCalendarModal: true })
  },

  // 隐藏日历
  hideCalendar() {
    this.setData({ showCalendarModal: false })
  },

  // 显示设置
  showSettings() {
    wx.navigateTo({
      url: '/pages/teaching-settings/index'
    })
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadStats()
    this.loadTodayClasses()
    this.loadPendingTasks()

    setTimeout(() => {
      wx.stopPullDownRefresh()
    }, 1000)
  }
})
