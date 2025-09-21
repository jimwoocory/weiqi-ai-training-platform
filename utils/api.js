// utils/api.js
const { request } = require('./request')

// API 基础配置
const API_BASE = 'https://api.weiqi-training.com'

// 用户相关 API
const userAPI = {
  // 登录
  login: (data) => request({
    url: '/auth/login',
    method: 'POST',
    data
  }),

  // 注册
  register: (data) => request({
    url: '/auth/register',
    method: 'POST',
    data
  }),

  // 获取用户信息
  getUserInfo: () => request({
    url: '/user/info',
    method: 'GET'
  }),

  // 更新用户信息
  updateUserInfo: (data) => request({
    url: '/user/info',
    method: 'PUT',
    data
  }),

  // 上传头像
  uploadAvatar: (filePath) => {
    return new Promise((resolve, reject) => {
      wx.uploadFile({
        url: `${API_BASE}/user/avatar`,
        filePath,
        name: 'avatar',
        header: {
          'Authorization': `Bearer ${wx.getStorageSync('token')}`
        },
        success: (res) => {
          const data = JSON.parse(res.data)
          if (data.code === 200) {
            resolve(data.data)
          } else {
            reject(new Error(data.message))
          }
        },
        fail: reject
      })
    })
  }
}

// 练习相关 API
const practiceAPI = {
  // 获取练习类型列表
  getPracticeTypes: () => request({
    url: '/practice/types',
    method: 'GET'
  }),

  // 获取练习题目
  getPracticeQuestions: (typeId, level) => request({
    url: '/practice/questions',
    method: 'GET',
    data: { typeId, level }
  }),

  // 提交练习答案
  submitPractice: (data) => request({
    url: '/practice/submit',
    method: 'POST',
    data
  }),

  // 获取练习历史
  getPracticeHistory: (page = 1, limit = 10) => request({
    url: '/practice/history',
    method: 'GET',
    data: { page, limit }
  }),

  // 获取练习统计
  getPracticeStats: (timeRange) => request({
    url: '/practice/stats',
    method: 'GET',
    data: { timeRange }
  })
}

// 等级评测相关 API
const assessmentAPI = {
  // 开始等级评测
  startAssessment: () => request({
    url: '/assessment/start',
    method: 'POST'
  }),

  // 获取评测题目
  getAssessmentQuestion: (assessmentId) => request({
    url: `/assessment/${assessmentId}/question`,
    method: 'GET'
  }),

  // 提交评测答案
  submitAssessmentAnswer: (assessmentId, data) => request({
    url: `/assessment/${assessmentId}/answer`,
    method: 'POST',
    data
  }),

  // 完成评测
  finishAssessment: (assessmentId) => request({
    url: `/assessment/${assessmentId}/finish`,
    method: 'POST'
  }),

  // 获取评测结果
  getAssessmentResult: (assessmentId) => request({
    url: `/assessment/${assessmentId}/result`,
    method: 'GET'
  })
}

// 作业相关 API
const homeworkAPI = {
  // 获取作业列表
  getHomeworkList: (status, page = 1, limit = 10) => request({
    url: '/homework/list',
    method: 'GET',
    data: { status, page, limit }
  }),

  // 获取作业详情
  getHomeworkDetail: (homeworkId) => request({
    url: `/homework/${homeworkId}`,
    method: 'GET'
  }),

  // 提交作业
  submitHomework: (homeworkId, data) => request({
    url: `/homework/${homeworkId}/submit`,
    method: 'POST',
    data
  }),

  // 创建作业（老师）
  createHomework: (data) => request({
    url: '/homework/create',
    method: 'POST',
    data
  }),

  // 批改作业（老师）
  gradeHomework: (homeworkId, studentId, data) => request({
    url: `/homework/${homeworkId}/grade/${studentId}`,
    method: 'POST',
    data
  }),

  // 获取待批改作业（老师）
  getPendingHomework: (page = 1, limit = 10) => request({
    url: '/homework/pending',
    method: 'GET',
    data: { page, limit }
  })
}

// 教学管理相关 API
const teachingAPI = {
  // 获取班级列表
  getClassList: () => request({
    url: '/teaching/classes',
    method: 'GET'
  }),

  // 创建班级
  createClass: (data) => request({
    url: '/teaching/classes',
    method: 'POST',
    data
  }),

  // 获取班级详情
  getClassDetail: (classId) => request({
    url: `/teaching/classes/${classId}`,
    method: 'GET'
  }),

  // 获取学生列表
  getStudentList: (classId, page = 1, limit = 10) => request({
    url: '/teaching/students',
    method: 'GET',
    data: { classId, page, limit }
  }),

  // 添加学生
  addStudent: (classId, studentData) => request({
    url: `/teaching/classes/${classId}/students`,
    method: 'POST',
    data: studentData
  }),

  // 获取课程列表
  getCourseList: (classId) => request({
    url: '/teaching/courses',
    method: 'GET',
    data: { classId }
  }),

  // 创建课程
  createCourse: (data) => request({
    url: '/teaching/courses',
    method: 'POST',
    data
  }),

  // 获取教学资源
  getTeachingResources: (type, page = 1, limit = 10) => request({
    url: '/teaching/resources',
    method: 'GET',
    data: { type, page, limit }
  }),

  // 上传教学资源
  uploadResource: (filePath, resourceData) => {
    return new Promise((resolve, reject) => {
      wx.uploadFile({
        url: `${API_BASE}/teaching/resources`,
        filePath,
        name: 'file',
        formData: resourceData,
        header: {
          'Authorization': `Bearer ${wx.getStorageSync('token')}`
        },
        success: (res) => {
          const data = JSON.parse(res.data)
          if (data.code === 200) {
            resolve(data.data)
          } else {
            reject(new Error(data.message))
          }
        },
        fail: reject
      })
    })
  }
}

// 对弈相关 API
const gameAPI = {
  // 开始匹配
  startMatching: (gameMode, settings) => request({
    url: '/game/match',
    method: 'POST',
    data: { gameMode, settings }
  }),

  // 取消匹配
  cancelMatching: () => request({
    url: '/game/match/cancel',
    method: 'POST'
  }),

  // 创建房间
  createRoom: (roomData) => request({
    url: '/game/rooms',
    method: 'POST',
    data: roomData
  }),

  // 获取房间列表
  getRoomList: (page = 1, limit = 10) => request({
    url: '/game/rooms',
    method: 'GET',
    data: { page, limit }
  }),

  // 加入房间
  joinRoom: (roomId) => request({
    url: `/game/rooms/${roomId}/join`,
    method: 'POST'
  }),

  // 获取在线用户
  getOnlineUsers: (filter) => request({
    url: '/game/users/online',
    method: 'GET',
    data: { filter }
  }),

  // 发起挑战
  challengeUser: (userId, gameSettings) => request({
    url: '/game/challenge',
    method: 'POST',
    data: { userId, gameSettings }
  }),

  // 开始AI对弈
  startAIGame: (aiId, settings) => request({
    url: '/game/ai',
    method: 'POST',
    data: { aiId, settings }
  }),

  // 获取AI列表
  getAIList: () => request({
    url: '/game/ai/list',
    method: 'GET'
  }),

  // 下棋
  makeMove: (gameId, move) => request({
    url: `/game/${gameId}/move`,
    method: 'POST',
    data: { move }
  }),

  // 认输
  resign: (gameId) => request({
    url: `/game/${gameId}/resign`,
    method: 'POST'
  }),

  // 请求和棋
  requestDraw: (gameId) => request({
    url: `/game/${gameId}/draw`,
    method: 'POST'
  }),

  // 获取对局历史
  getGameHistory: (page = 1, limit = 10) => request({
    url: '/game/history',
    method: 'GET',
    data: { page, limit }
  })
}

// 拍照分析相关 API
const cameraAPI = {
  // 上传棋盘图片
  uploadBoardImage: (filePath) => {
    return new Promise((resolve, reject) => {
      wx.uploadFile({
        url: `${API_BASE}/camera/upload`,
        filePath,
        name: 'image',
        header: {
          'Authorization': `Bearer ${wx.getStorageSync('token')}`
        },
        success: (res) => {
          const data = JSON.parse(res.data)
          if (data.code === 200) {
            resolve(data.data)
          } else {
            reject(new Error(data.message))
          }
        },
        fail: reject
      })
    })
  },

  // 分析棋盘
  analyzeBoard: (imageId, analysisType) => request({
    url: '/camera/analyze',
    method: 'POST',
    data: { imageId, analysisType }
  }),

  // 获取分析结果
  getAnalysisResult: (analysisId) => request({
    url: `/camera/analysis/${analysisId}`,
    method: 'GET'
  }),

  // 获取分析历史
  getAnalysisHistory: (page = 1, limit = 10) => request({
    url: '/camera/history',
    method: 'GET',
    data: { page, limit }
  }),

  // 保存分析结果
  saveAnalysis: (analysisId, title) => request({
    url: `/camera/analysis/${analysisId}/save`,
    method: 'POST',
    data: { title }
  })
}

// 沟通交流相关 API
const communicationAPI = {
  // 获取消息列表
  getMessageList: (type, page = 1, limit = 10) => request({
    url: '/communication/messages',
    method: 'GET',
    data: { type, page, limit }
  }),

  // 发送消息
  sendMessage: (data) => request({
    url: '/communication/messages',
    method: 'POST',
    data
  }),

  // 获取对话历史
  getChatHistory: (chatId, page = 1, limit = 20) => request({
    url: `/communication/chats/${chatId}/messages`,
    method: 'GET',
    data: { page, limit }
  }),

  // 创建群聊
  createGroup: (data) => request({
    url: '/communication/groups',
    method: 'POST',
    data
  }),

  // 获取群聊列表
  getGroupList: () => request({
    url: '/communication/groups',
    method: 'GET'
  }),

  // 加入群聊
  joinGroup: (groupId) => request({
    url: `/communication/groups/${groupId}/join`,
    method: 'POST'
  }),

  // 获取通知列表
  getNotifications: (page = 1, limit = 10) => request({
    url: '/communication/notifications',
    method: 'GET',
    data: { page, limit }
  }),

  // 标记通知已读
  markNotificationRead: (notificationId) => request({
    url: `/communication/notifications/${notificationId}/read`,
    method: 'POST'
  })
}

// 数据分析相关 API
const analyticsAPI = {
  // 获取学生统计数据
  getStudentStats: (timeRange) => request({
    url: '/analytics/student/stats',
    method: 'GET',
    data: { timeRange }
  }),

  // 获取老师统计数据
  getTeacherStats: (timeRange) => request({
    url: '/analytics/teacher/stats',
    method: 'GET',
    data: { timeRange }
  }),

  // 获取管理员统计数据
  getAdminStats: (timeRange) => request({
    url: '/analytics/admin/stats',
    method: 'GET',
    data: { timeRange }
  }),

  // 获取趋势数据
  getTrendData: (userRole, timeRange) => request({
    url: '/analytics/trend',
    method: 'GET',
    data: { userRole, timeRange }
  }),

  // 获取能力数据
  getAbilityData: () => request({
    url: '/analytics/ability',
    method: 'GET'
  }),

  // 获取等级分布
  getLevelDistribution: (classId) => request({
    url: '/analytics/level-distribution',
    method: 'GET',
    data: { classId }
  }),

  // 获取收入数据
  getRevenueData: (type) => request({
    url: '/analytics/revenue',
    method: 'GET',
    data: { type }
  }),

  // 获取最近练习记录
  getRecentPractices: (limit) => request({
    url: '/analytics/recent-practices',
    method: 'GET',
    data: { limit }
  }),

  // 获取弱项分析
  getWeaknessAnalysis: () => request({
    url: '/analytics/weakness',
    method: 'GET'
  }),

  // 获取班级表现
  getClassPerformance: () => request({
    url: '/analytics/class-performance',
    method: 'GET'
  }),

  // 获取学生进步数据
  getStudentProgress: (period) => request({
    url: '/analytics/student-progress',
    method: 'GET',
    data: { period }
  }),

  // 获取运营数据
  getOperationData: (timeRange) => request({
    url: '/analytics/operation',
    method: 'GET',
    data: { timeRange }
  }),

  // 获取教师排行
  getTeacherRanking: (type) => request({
    url: '/analytics/teacher-ranking',
    method: 'GET',
    data: { type }
  }),

  // 获取老师班级列表
  getTeacherClasses: () => request({
    url: '/analytics/teacher-classes',
    method: 'GET'
  }),

  // 生成报告
  generateReport: (data) => request({
    url: '/analytics/report/generate',
    method: 'POST',
    data
  }),

  // 生成弱项报告
  generateWeaknessReport: () => request({
    url: '/analytics/weakness-report',
    method: 'POST'
  }),

  // 生成班级报告
  generateClassReport: () => request({
    url: '/analytics/class-report',
    method: 'POST'
  }),

  // 生成运营报告
  generateOperationReport: () => request({
    url: '/analytics/operation-report',
    method: 'POST'
  })
}

module.exports = {
  userAPI,
  practiceAPI,
  assessmentAPI,
  homeworkAPI,
  teachingAPI,
  gameAPI,
  cameraAPI,
  communicationAPI,
  analyticsAPI
}
