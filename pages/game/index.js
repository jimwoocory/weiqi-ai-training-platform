// pages/game/index.js
const { gameAPI, userAPI } = require('../../utils/api')
const { formatTime } = require('../../utils/common')
const { GAME_STATUS, USER_ROLES } = require('../../utils/constants')

Page({
  data: {
    gameMode: 'quick', // quick, custom, ai
    userInfo: {},

    // 快速对局
    opponent: null,
    matching: false,
    gameStarted: false,
    quickSettings: {
      boardSize: 19,
      timeControl: 'rapid'
    },

    // 自定义对局
    rooms: [],
    showCreateRoomModal: false,
    newRoom: {
      name: '',
      description: '',
      boardSize: 19,
      timeControlIndex: 1,
      isPrivate: false,
      allowSpectators: true,
      password: ''
    },
    timeControlOptions: [
      { value: 'blitz', text: '闪电 (5分钟)', minutes: 5 },
      { value: 'rapid', text: '快棋 (15分钟)', minutes: 15 },
      { value: 'standard', text: '标准 (30分钟)', minutes: 30 },
      { value: 'long', text: '长考 (60分钟)', minutes: 60 }
    ],
    canCreateRoom: false,

    // 人机对弈
    aiOpponents: [],
    selectedAI: null,
    aiSettings: {
      handicap: 0,
      komi: 3,
      analysisMode: false
    },
    handicapOptions: ['无让子', '让2子', '让3子', '让4子', '让5子', '让6子', '让7子', '让8子', '让9子'],
    komiOptions: ['无贴目', '5.5目', '6.5目', '7.5目'],

    // 在线用户
    onlineUsers: [],
    userFilter: 'all',
    filteredUsers: []
  },

  onLoad(options) {
    this.initUserInfo()
    this.loadAIOpponents()
    this.loadOnlineUsers()
    this.loadRooms()

    // 设置WebSocket连接
    this.setupWebSocket()
  },

  onShow() {
    this.loadOnlineUsers()
    this.loadRooms()
  },

  onHide() {
    // 如果正在匹配，取消匹配
    if (this.data.matching) {
      this.cancelMatch()
    }
  },

  onUnload() {
    // 断开WebSocket连接
    if (this.websocket) {
      this.websocket.close()
    }
  },

  onPullDownRefresh() {
    this.refreshData()
  },

  // 初始化用户信息
  initUserInfo() {
    const userInfo = wx.getStorageSync('userInfo')
    this.setData({ userInfo })
  },

  // 设置WebSocket连接
  setupWebSocket() {
    const token = wx.getStorageSync('userToken')
    if (!token) return

    this.websocket = wx.connectSocket({
      url: 'wss://api.weiqi-training.com/ws/game',
      header: {
        'Authorization': `Bearer ${token}`
      }
    })

    this.websocket.onOpen(() => {
      console.log('WebSocket连接已建立')
    })

    this.websocket.onMessage((res) => {
      const data = JSON.parse(res.data)
      this.handleWebSocketMessage(data)
    })

    this.websocket.onError((error) => {
      console.error('WebSocket连接错误:', error)
    })

    this.websocket.onClose(() => {
      console.log('WebSocket连接已关闭')
      // 尝试重连
      setTimeout(() => {
        this.setupWebSocket()
      }, 3000)
    })
  },

  // 处理WebSocket消息
  handleWebSocketMessage(data) {
    switch (data.type) {
    case 'match_found':
      this.setData({
        opponent: data.opponent,
        matching: false
      })
      wx.showToast({
        title: '找到对手！',
        icon: 'success'
      })
      break

    case 'game_started':
      this.setData({ gameStarted: true })
      wx.navigateTo({
        url: `/pages/game-board/index?gameId=${data.gameId}`
      })
      break

    case 'challenge_received':
      this.handleChallengeReceived(data.challenge)
      break

    case 'room_updated':
      this.loadRooms()
      break

    case 'users_updated':
      this.loadOnlineUsers()
      break
    }
  },

  // 刷新数据
  async refreshData() {
    try {
      await Promise.all([
        this.loadOnlineUsers(),
        this.loadRooms(),
        this.loadAIOpponents()
      ])
      wx.stopPullDownRefresh()
    } catch (error) {
      console.error('刷新数据失败:', error)
      wx.stopPullDownRefresh()
    }
  },

  // 选择游戏模式
  selectMode(e) {
    const mode = e.currentTarget.dataset.mode
    this.setData({ gameMode: mode })

    // 取消当前匹配
    if (this.data.matching) {
      this.cancelMatch()
    }
  },

  // 设置棋盘大小
  setBoardSize(e) {
    const size = parseInt(e.currentTarget.dataset.size)
    this.setData({
      'quickSettings.boardSize': size
    })
  },

  // 设置时间控制
  setTimeControl(e) {
    const type = e.currentTarget.dataset.type
    this.setData({
      'quickSettings.timeControl': type
    })
  },

  // 开始匹配
  async startMatch() {
    try {
      this.setData({ matching: true })

      await gameAPI.matchOpponent({
        boardSize: this.data.quickSettings.boardSize,
        timeControl: this.data.quickSettings.timeControl,
        level: this.data.userInfo.level
      })

      wx.showToast({
        title: '开始匹配...',
        icon: 'loading'
      })
    } catch (error) {
      console.error('开始匹配失败:', error)
      this.setData({ matching: false })
      wx.showToast({
        title: '匹配失败',
        icon: 'none'
      })
    }
  },

  // 取消匹配
  async cancelMatch() {
    try {
      await gameAPI.cancelMatch()
      this.setData({
        matching: false,
        opponent: null
      })

      wx.showToast({
        title: '已取消匹配',
        icon: 'success'
      })
    } catch (error) {
      console.error('取消匹配失败:', error)
    }
  },

  // 开始游戏
  async startGame() {
    try {
      wx.showLoading({ title: '创建对局...' })

      const gameData = await gameAPI.createGame({
        opponentId: this.data.opponent.id,
        boardSize: this.data.quickSettings.boardSize,
        timeControl: this.data.quickSettings.timeControl
      })

      wx.hideLoading()
      wx.navigateTo({
        url: `/pages/game-board/index?gameId=${gameData.id}`
      })
    } catch (error) {
      console.error('创建游戏失败:', error)
      wx.hideLoading()
      wx.showToast({
        title: '创建失败',
        icon: 'none'
      })
    }
  },

  // 加载AI对手
  async loadAIOpponents() {
    try {
      const aiOpponents = await gameAPI.getAIOpponents()
      this.setData({ aiOpponents })
    } catch (error) {
      console.error('加载AI对手失败:', error)
    }
  },

  // 选择AI
  selectAI(e) {
    const aiId = e.currentTarget.dataset.id
    this.setData({ selectedAI: aiId })
  },

  // 让子设置变化
  onHandicapChange(e) {
    this.setData({
      'aiSettings.handicap': parseInt(e.detail.value)
    })
  },

  // 贴目设置变化
  onKomiChange(e) {
    this.setData({
      'aiSettings.komi': parseInt(e.detail.value)
    })
  },

  // 分析模式变化
  onAnalysisModeChange(e) {
    this.setData({
      'aiSettings.analysisMode': e.detail.value
    })
  },

  // 开始AI对弈
  async startAIGame() {
    if (!this.data.selectedAI) return

    try {
      wx.showLoading({ title: '创建对局...' })

      const gameData = await gameAPI.createAIGame({
        aiId: this.data.selectedAI,
        boardSize: 19,
        handicap: this.data.aiSettings.handicap,
        komi: this.data.aiSettings.komi,
        analysisMode: this.data.aiSettings.analysisMode
      })

      wx.hideLoading()
      wx.navigateTo({
        url: `/pages/game-board/index?gameId=${gameData.id}&mode=ai`
      })
    } catch (error) {
      console.error('创建AI对局失败:', error)
      wx.hideLoading()
      wx.showToast({
        title: '创建失败',
        icon: 'none'
      })
    }
  },

  // 加载房间列表
  async loadRooms() {
    try {
      const rooms = await gameAPI.getRooms()
      this.setData({
        rooms: rooms.map(room => ({
          ...room,
          timeControlText: this.getTimeControlText(room.timeControl),
          statusText: this.getRoomStatusText(room.status)
        }))
      })
    } catch (error) {
      console.error('加载房间列表失败:', error)
    }
  },

  // 获取时间控制文本
  getTimeControlText(timeControl) {
    const option = this.data.timeControlOptions.find(opt => opt.value === timeControl)
    return option ? option.text : timeControl
  },

  // 获取房间状态文本
  getRoomStatusText(status) {
    const statusMap = {
      waiting: '等待中',
      playing: '对局中',
      finished: '已结束'
    }
    return statusMap[status] || status
  },

  // 创建房间
  createRoom() {
    this.setData({
      showCreateRoomModal: true,
      newRoom: {
        name: '',
        description: '',
        boardSize: 19,
        timeControlIndex: 1,
        isPrivate: false,
        allowSpectators: true,
        password: ''
      },
      canCreateRoom: false
    })
  },

  // 关闭创建房间弹窗
  closeCreateRoomModal() {
    this.setData({ showCreateRoomModal: false })
  },

  // 房间名称输入
  onRoomNameInput(e) {
    this.setData({
      'newRoom.name': e.detail.value
    })
    this.checkCanCreateRoom()
  },

  // 房间描述输入
  onRoomDescInput(e) {
    this.setData({
      'newRoom.description': e.detail.value
    })
  },

  // 棋盘大小变化
  onBoardSizeChange(e) {
    this.setData({
      'newRoom.boardSize': parseInt(e.detail.value)
    })
  },

  // 时间控制变化
  onTimeControlChange(e) {
    this.setData({
      'newRoom.timeControlIndex': parseInt(e.detail.value)
    })
  },

  // 私人房间变化
  onPrivateChange(e) {
    this.setData({
      'newRoom.isPrivate': e.detail.value
    })
    this.checkCanCreateRoom()
  },

  // 允许观战变化
  onSpectatorsChange(e) {
    this.setData({
      'newRoom.allowSpectators': e.detail.value
    })
  },

  // 密码输入
  onPasswordInput(e) {
    this.setData({
      'newRoom.password': e.detail.value
    })
    this.checkCanCreateRoom()
  },

  // 检查是否可以创建房间
  checkCanCreateRoom() {
    const { name, isPrivate, password } = this.data.newRoom
    const canCreate = name.trim() && (!isPrivate || password.trim())
    this.setData({ canCreateRoom: canCreate })
  },

  // 确认创建房间
  async confirmCreateRoom() {
    if (!this.data.canCreateRoom) return

    try {
      wx.showLoading({ title: '创建中...' })

      const { newRoom, timeControlOptions } = this.data
      const timeControl = timeControlOptions[newRoom.timeControlIndex]

      const roomData = await gameAPI.createRoom({
        name: newRoom.name,
        description: newRoom.description,
        boardSize: newRoom.boardSize,
        timeControl: timeControl.value,
        isPrivate: newRoom.isPrivate,
        allowSpectators: newRoom.allowSpectators,
        password: newRoom.password
      })

      wx.hideLoading()
      wx.showToast({
        title: '创建成功',
        icon: 'success'
      })

      this.closeCreateRoomModal()
      this.loadRooms()

      // 进入房间
      wx.navigateTo({
        url: `/pages/game-room/index?roomId=${roomData.id}`
      })
    } catch (error) {
      console.error('创建房间失败:', error)
      wx.hideLoading()
      wx.showToast({
        title: '创建失败',
        icon: 'none'
      })
    }
  },

  // 加入房间
  joinRoom() {
    wx.showModal({
      title: '加入房间',
      content: '请输入房间ID',
      editable: true,
      success: (res) => {
        if (res.confirm && res.content) {
          this.joinRoomById(null, res.content)
        }
      }
    })
  },

  // 通过ID加入房间
  async joinRoomById(e, roomId) {
    const id = roomId || e.currentTarget.dataset.id

    try {
      wx.showLoading({ title: '加入中...' })

      await gameAPI.joinRoom(id)

      wx.hideLoading()
      wx.navigateTo({
        url: `/pages/game-room/index?roomId=${id}`
      })
    } catch (error) {
      console.error('加入房间失败:', error)
      wx.hideLoading()

      if (error.message.includes('password')) {
        // 需要密码
        wx.showModal({
          title: '输入密码',
          content: '该房间需要密码',
          editable: true,
          success: async (res) => {
            if (res.confirm && res.content) {
              try {
                await gameAPI.joinRoom(id, res.content)
                wx.navigateTo({
                  url: `/pages/game-room/index?roomId=${id}`
                })
              } catch (error) {
                wx.showToast({
                  title: '密码错误',
                  icon: 'none'
                })
              }
            }
          }
        })
      } else {
        wx.showToast({
          title: '加入失败',
          icon: 'none'
        })
      }
    }
  },

  // 刷新房间
  refreshRooms() {
    this.loadRooms()
  },

  // 加载在线用户
  async loadOnlineUsers() {
    try {
      const users = await gameAPI.getOnlineUsers()
      this.setData({ onlineUsers: users })
      this.filterUsers()
    } catch (error) {
      console.error('加载在线用户失败:', error)
    }
  },

  // 设置用户筛选
  setUserFilter(e) {
    const filter = e.currentTarget.dataset.filter
    this.setData({ userFilter: filter })
    this.filterUsers()
  },

  // 筛选用户
  filterUsers() {
    const { onlineUsers, userFilter, userInfo } = this.data
    let filteredUsers = onlineUsers

    switch (userFilter) {
    case 'friends':
      filteredUsers = onlineUsers.filter(user => user.isFriend)
      break
    case 'similar':
      filteredUsers = onlineUsers.filter(user =>
        Math.abs(user.rating - userInfo.rating) <= 200
      )
      break
    }

    this.setData({ filteredUsers })
  },

  // 挑战用户
  challengeUser(e) {
    const userId = e.currentTarget.dataset.id
    const user = this.data.onlineUsers.find(u => u.id === userId)

    if (!user || user.status !== 'online') {
      wx.showToast({
        title: '该用户不可挑战',
        icon: 'none'
      })
      return
    }

    wx.showModal({
      title: '发起挑战',
      content: `确定要向 ${user.nickname} 发起挑战吗？`,
      success: async (res) => {
        if (res.confirm) {
          try {
            await gameAPI.challengeUser({
              userId: userId,
              boardSize: this.data.quickSettings.boardSize,
              timeControl: this.data.quickSettings.timeControl
            })

            wx.showToast({
              title: '挑战已发送',
              icon: 'success'
            })
          } catch (error) {
            console.error('发起挑战失败:', error)
            wx.showToast({
              title: '挑战失败',
              icon: 'none'
            })
          }
        }
      }
    })
  },

  // 处理收到的挑战
  handleChallengeReceived(challenge) {
    wx.showModal({
      title: '收到挑战',
      content: `${challenge.challenger.nickname} 向你发起挑战，是否接受？`,
      success: async (res) => {
        try {
          if (res.confirm) {
            await gameAPI.acceptChallenge(challenge.id)
            wx.showToast({
              title: '已接受挑战',
              icon: 'success'
            })
          } else {
            await gameAPI.rejectChallenge(challenge.id)
          }
        } catch (error) {
          console.error('处理挑战失败:', error)
        }
      }
    })
  },

  // 显示对局记录
  showGameHistory() {
    wx.navigateTo({
      url: '/pages/game-history/index'
    })
  }
})
