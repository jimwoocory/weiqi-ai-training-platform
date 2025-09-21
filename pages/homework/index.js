// pages/homework/index.js
const { homeworkAPI } = require('../../utils/api')
const { formatDate, formatDateTime } = require('../../utils/common')
const { HOMEWORK_STATUS, HOMEWORK_STATUS_NAMES, USER_ROLES } = require('../../utils/constants')

Page({
  data: {
    userRole: '',
    currentFilter: 'all',
    homeworkList: [],
    stats: {
      all: 0,
      assigned: 0,
      submitted: 0,
      reviewed: 0,
      overdue: 0
    },
    loading: false,
    hasMore: true,
    page: 1,

    // 创建作业相关
    showCreateModal: false,
    newHomework: {
      title: '',
      description: '',
      dueDate: '',
      type: 'practice',
      classIds: []
    },
    classList: [],
    dateTimeRange: [[], []],
    dateTimeIndex: [0, 0],
    canCreate: false
  },

  onLoad(options) {
    this.initUserRole()
    this.initDateTimeRange()
    this.loadClassList()
    this.loadHomeworkList()
    this.loadStats()
  },

  onShow() {
    // 页面显示时刷新数据
    this.refreshData()
  },

  onPullDownRefresh() {
    this.refreshData()
  },

  onReachBottom() {
    this.loadMore()
  },

  // 初始化用户角色
  initUserRole() {
    const userInfo = wx.getStorageSync('userInfo')
    this.setData({
      userRole: userInfo?.role || 'guest'
    })
  },

  // 初始化日期时间选择器
  initDateTimeRange() {
    const now = new Date()
    const dates = []
    const times = []

    // 生成未来30天的日期
    for (let i = 0; i < 30; i++) {
      const date = new Date(now.getTime() + i * 24 * 60 * 60 * 1000)
      dates.push(formatDate(date))
    }

    // 生成24小时时间
    for (let h = 0; h < 24; h++) {
      for (let m = 0; m < 60; m += 30) {
        const hour = h.toString().padStart(2, '0')
        const minute = m.toString().padStart(2, '0')
        times.push(`${hour}:${minute}`)
      }
    }

    this.setData({
      dateTimeRange: [dates, times]
    })
  },

  // 加载班级列表
  async loadClassList() {
    try {
      const classList = await homeworkAPI.getClassList()
      this.setData({
        classList: classList.map(item => ({
          ...item,
          selected: false
        }))
      })
    } catch (error) {
      console.error('加载班级列表失败:', error)
    }
  },

  // 加载作业列表
  async loadHomeworkList(refresh = false) {
    if (this.data.loading) return

    this.setData({ loading: true })

    try {
      const page = refresh ? 1 : this.data.page
      const { currentFilter } = this.data

      const result = await homeworkAPI.getHomeworkList(currentFilter, page, 20)

      const homeworkList = result.list.map(item => ({
        ...item,
        statusText: HOMEWORK_STATUS_NAMES[item.status] || item.status,
        dueDate: formatDateTime(item.dueDate),
        completionRate: item.totalStudents > 0
          ? Math.round((item.completedStudents / item.totalStudents) * 100)
          : 0
      }))

      this.setData({
        homeworkList: refresh ? homeworkList : [...this.data.homeworkList, ...homeworkList],
        hasMore: result.hasMore,
        page: page + 1,
        loading: false
      })

      if (refresh) {
        wx.stopPullDownRefresh()
      }
    } catch (error) {
      console.error('加载作业列表失败:', error)
      this.setData({ loading: false })

      wx.showToast({
        title: '加载失败',
        icon: 'none'
      })
    }
  },

  // 加载统计数据
  async loadStats() {
    try {
      const stats = await homeworkAPI.getStats()
      this.setData({ stats })
    } catch (error) {
      console.error('加载统计数据失败:', error)
    }
  },

  // 刷新数据
  refreshData() {
    this.setData({
      page: 1,
      hasMore: true
    })
    this.loadHomeworkList(true)
    this.loadStats()
  },

  // 加载更多
  loadMore() {
    if (this.data.hasMore && !this.data.loading) {
      this.loadHomeworkList()
    }
  },

  // 切换筛选器
  switchFilter(e) {
    const filter = e.currentTarget.dataset.filter
    if (filter === this.data.currentFilter) return

    this.setData({
      currentFilter: filter,
      page: 1,
      hasMore: true,
      homeworkList: []
    })

    this.loadHomeworkList()
  },

  // 查看作业详情
  viewHomework(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/homework-detail/index?id=${id}`
    })
  },

  // 提交作业
  submitHomework(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/homework-submit/index?id=${id}`
    })
  },

  // 修改提交
  editSubmission(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/homework-submit/index?id=${id}&edit=true`
    })
  },

  // 查看批改反馈
  viewFeedback(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/homework-feedback/index?id=${id}`
    })
  },

  // 编辑作业
  editHomework(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/homework-edit/index?id=${id}`
    })
  },

  // 批改提交
  reviewSubmissions(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/homework-review/index?id=${id}`
    })
  },

  // 删除作业
  deleteHomework(e) {
    const id = e.currentTarget.dataset.id

    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个作业吗？此操作不可恢复。',
      success: async (res) => {
        if (res.confirm) {
          try {
            await homeworkAPI.deleteHomework(id)

            wx.showToast({
              title: '删除成功',
              icon: 'success'
            })

            this.refreshData()
          } catch (error) {
            console.error('删除作业失败:', error)
            wx.showToast({
              title: '删除失败',
              icon: 'none'
            })
          }
        }
      }
    })
  },

  // 查看进度（家长视图）
  viewProgress(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/homework-progress/index?id=${id}`
    })
  },

  // 创建作业
  createHomework() {
    this.setData({
      showCreateModal: true,
      newHomework: {
        title: '',
        description: '',
        dueDate: '',
        type: 'practice',
        classIds: []
      },
      canCreate: false
    })

    // 重置班级选择状态
    const classList = this.data.classList.map(item => ({
      ...item,
      selected: false
    }))
    this.setData({ classList })
  },

  // 关闭创建弹窗
  closeCreateModal() {
    this.setData({ showCreateModal: false })
  },

  // 标题输入
  onTitleInput(e) {
    this.setData({
      'newHomework.title': e.detail.value
    })
    this.checkCanCreate()
  },

  // 描述输入
  onDescInput(e) {
    this.setData({
      'newHomework.description': e.detail.value
    })
    this.checkCanCreate()
  },

  // 日期时间选择
  onDateTimeChange(e) {
    const [dateIndex, timeIndex] = e.detail.value
    const { dateTimeRange } = this.data

    const selectedDate = dateTimeRange[0][dateIndex]
    const selectedTime = dateTimeRange[1][timeIndex]
    const dueDate = `${selectedDate} ${selectedTime}`

    this.setData({
      dateTimeIndex: [dateIndex, timeIndex],
      'newHomework.dueDate': dueDate
    })
    this.checkCanCreate()
  },

  // 切换班级选择
  toggleClass(e) {
    const classId = e.currentTarget.dataset.id
    const classList = this.data.classList.map(item => {
      if (item.id === classId) {
        return { ...item, selected: !item.selected }
      }
      return item
    })

    const selectedClassIds = classList
      .filter(item => item.selected)
      .map(item => item.id)

    this.setData({
      classList,
      'newHomework.classIds': selectedClassIds
    })
    this.checkCanCreate()
  },

  // 选择作业类型
  selectType(e) {
    const type = e.currentTarget.dataset.type
    this.setData({
      'newHomework.type': type
    })
  },

  // 检查是否可以创建
  checkCanCreate() {
    const { title, description, dueDate, classIds } = this.data.newHomework
    const canCreate = title.trim() && description.trim() && dueDate && classIds.length > 0

    this.setData({ canCreate })
  },

  // 确认创建
  async confirmCreate() {
    if (!this.data.canCreate) return

    try {
      wx.showLoading({ title: '创建中...' })

      await homeworkAPI.createHomework(this.data.newHomework)

      wx.hideLoading()
      wx.showToast({
        title: '创建成功',
        icon: 'success'
      })

      this.closeCreateModal()
      this.refreshData()
    } catch (error) {
      console.error('创建作业失败:', error)
      wx.hideLoading()
      wx.showToast({
        title: '创建失败',
        icon: 'none'
      })
    }
  }
})
