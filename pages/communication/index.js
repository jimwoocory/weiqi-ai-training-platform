// pages/communication/index.js
const app = getApp()

Page({
  data: {
    currentView: 'list', // 'list' | 'chat'
    searchKeyword: '',
    systemNotificationCount: 3,
    announcementCount: 2,
    conversationList: [],
    contactList: [],
    messageList: [],
    currentContact: null,
    inputText: '',
    isVoiceMode: false,
    isRecording: false,
    showExtensions: false,
    showContactModal: false,
    scrollTop: 0,
    scrollIntoView: ''
  },

  onLoad(options) {
    console.log('师生沟通页面加载')
    this.loadConversations()
    this.loadContacts()

    // 如果有传入联系人ID，直接进入聊天
    if (options.contactId) {
      this.enterChatById(options.contactId)
    }
  },

  onShow() {
    // 刷新会话列表
    if (this.data.currentView === 'list') {
      this.loadConversations()
    }
  },

  // 加载会话列表
  loadConversations() {
    // 模拟会话数据
    const conversations = [
      {
        id: 1,
        name: '张老师',
        avatar: '/images/teacher-avatar.png',
        role: 'teacher',
        lastMessage: '今天的作业完成得很好，继续加油！',
        lastMessageTime: '14:30',
        unreadCount: 2,
        isOnline: true
      },
      {
        id: 2,
        name: '李妈妈',
        avatar: '/images/parent-avatar.png',
        role: 'parent',
        lastMessage: '孩子最近的学习情况怎么样？',
        lastMessageTime: '昨天',
        unreadCount: 0,
        isOnline: false
      },
      {
        id: 3,
        name: '初级班群',
        avatar: '/images/group-avatar.png',
        role: 'group',
        lastMessage: '明天上课时间调整为下午2点',
        lastMessageTime: '昨天',
        unreadCount: 1,
        isOnline: true
      }
    ]

    this.setData({ conversationList: conversations })
  },

  // 加载联系人列表
  loadContacts() {
    const userInfo = app.globalData.userInfo
    let contacts = []

    // 根据用户角色显示不同的联系人
    switch (userInfo.role) {
    case 'student':
      contacts = [
        {
          id: 1,
          name: '张老师',
          avatar: '/images/teacher-avatar.png',
          role: 'teacher',
          roleText: '围棋老师',
          isOnline: true
        },
        {
          id: 2,
          name: '李老师',
          avatar: '/images/teacher-avatar2.png',
          role: 'teacher',
          roleText: '围棋老师',
          isOnline: false
        }
      ]
      break
    case 'parent':
      contacts = [
        {
          id: 1,
          name: '张老师',
          avatar: '/images/teacher-avatar.png',
          role: 'teacher',
          roleText: '孩子的围棋老师',
          isOnline: true
        },
        {
          id: 3,
          name: '小明',
          avatar: '/images/student-avatar.png',
          role: 'student',
          roleText: '我的孩子',
          isOnline: true
        }
      ]
      break
    case 'teacher':
      contacts = [
        {
          id: 3,
          name: '小明',
          avatar: '/images/student-avatar.png',
          role: 'student',
          roleText: '初级班学生',
          isOnline: true
        },
        {
          id: 4,
          name: '小红',
          avatar: '/images/student-avatar2.png',
          role: 'student',
          roleText: '初级班学生',
          isOnline: false
        },
        {
          id: 2,
          name: '李妈妈',
          avatar: '/images/parent-avatar.png',
          role: 'parent',
          roleText: '小明家长',
          isOnline: false
        }
      ]
      break
    }

    this.setData({ contactList: contacts })
  },

  // 搜索输入
  onSearchInput(e) {
    const keyword = e.detail.value
    this.setData({ searchKeyword: keyword })

    if (keyword.trim()) {
      this.searchConversations(keyword)
    } else {
      this.loadConversations()
    }
  },

  // 搜索会话
  searchConversations(keyword) {
    const allConversations = this.data.conversationList
    const filteredList = allConversations.filter(item =>
      item.name.includes(keyword) || item.lastMessage.includes(keyword)
    )
    this.setData({ conversationList: filteredList })
  },

  // 进入聊天
  enterChat(e) {
    const conversation = e.currentTarget.dataset.conversation
    const contact = {
      id: conversation.id,
      name: conversation.name,
      avatar: conversation.avatar,
      role: conversation.role,
      isOnline: conversation.isOnline
    }

    this.setData({
      currentView: 'chat',
      currentContact: contact
    })

    this.loadMessages(contact.id)
  },

  // 根据ID进入聊天
  enterChatById(contactId) {
    const contact = this.data.contactList.find(item => item.id == contactId)
    if (contact) {
      this.setData({
        currentView: 'chat',
        currentContact: contact
      })
      this.loadMessages(contactId)
    }
  },

  // 加载消息列表
  loadMessages(contactId) {
    // 模拟消息数据
    const messages = [
      {
        id: 1,
        type: 'text',
        content: '老师好，我想问一下今天的作业',
        isSelf: true,
        avatar: '/images/student-avatar.png',
        timestamp: Date.now() - 3600000,
        showTime: true,
        timeText: '1小时前'
      },
      {
        id: 2,
        type: 'text',
        content: '你好！有什么问题可以随时问我',
        isSelf: false,
        avatar: '/images/teacher-avatar.png',
        timestamp: Date.now() - 3500000
      },
      {
        id: 3,
        type: 'image',
        imageUrl: '/images/homework-example.jpg',
        isSelf: true,
        avatar: '/images/student-avatar.png',
        timestamp: Date.now() - 3400000
      },
      {
        id: 4,
        type: 'text',
        content: '这道题的解法很好，但是在第15手可以有更优的选择',
        isSelf: false,
        avatar: '/images/teacher-avatar.png',
        timestamp: Date.now() - 3300000
      },
      {
        id: 5,
        type: 'homework',
        homework: {
          title: '死活题练习',
          description: '完成第3章的死活题，共10道',
          deadline: '2024-03-25 18:00'
        },
        isSelf: false,
        avatar: '/images/teacher-avatar.png',
        timestamp: Date.now() - 1800000,
        showTime: true,
        timeText: '30分钟前'
      }
    ]

    this.setData({
      messageList: messages,
      scrollIntoView: `msg-${messages[messages.length - 1].id}`
    })
  },

  // 返回会话列表
  backToList() {
    this.setData({
      currentView: 'list',
      currentContact: null,
      messageList: [],
      inputText: '',
      showExtensions: false
    })
  },

  // 输入文本变化
  onInputChange(e) {
    this.setData({ inputText: e.detail.value })
  },

  // 发送文本消息
  sendTextMessage() {
    const text = this.data.inputText.trim()
    if (!text) return

    const newMessage = {
      id: Date.now(),
      type: 'text',
      content: text,
      isSelf: true,
      avatar: app.globalData.userInfo.avatar,
      timestamp: Date.now()
    }

    const messageList = [...this.data.messageList, newMessage]
    this.setData({
      messageList: messageList,
      inputText: '',
      scrollIntoView: `msg-${newMessage.id}`
    })

    // 模拟对方回复
    setTimeout(() => {
      this.simulateReply()
    }, 1000)
  },

  // 模拟对方回复
  simulateReply() {
    const replies = [
      '收到，我来看看',
      '好的，明白了',
      '这个问题很好，让我详细解释一下',
      '继续加油！'
    ]

    const replyMessage = {
      id: Date.now(),
      type: 'text',
      content: replies[Math.floor(Math.random() * replies.length)],
      isSelf: false,
      avatar: this.data.currentContact.avatar,
      timestamp: Date.now()
    }

    const messageList = [...this.data.messageList, replyMessage]
    this.setData({
      messageList: messageList,
      scrollIntoView: `msg-${replyMessage.id}`
    })
  },

  // 切换语音输入模式
  toggleVoiceInput() {
    this.setData({
      isVoiceMode: !this.data.isVoiceMode,
      showExtensions: false
    })
  },

  // 开始录音
  startRecord() {
    this.setData({ isRecording: true })

    wx.startRecord({
      success: (res) => {
        console.log('录音成功:', res.tempFilePath)
        this.sendVoiceMessage(res.tempFilePath, res.duration)
      },
      fail: (error) => {
        console.error('录音失败:', error)
        wx.showToast({
          title: '录音失败',
          icon: 'none'
        })
      }
    })
  },

  // 停止录音
  stopRecord() {
    this.setData({ isRecording: false })
    wx.stopRecord()
  },

  // 取消录音
  cancelRecord() {
    this.setData({ isRecording: false })
    wx.stopRecord()
  },

  // 发送语音消息
  sendVoiceMessage(filePath, duration) {
    const newMessage = {
      id: Date.now(),
      type: 'voice',
      voiceUrl: filePath,
      duration: Math.ceil(duration / 1000),
      isSelf: true,
      avatar: app.globalData.userInfo.avatar,
      timestamp: Date.now(),
      isPlaying: false
    }

    const messageList = [...this.data.messageList, newMessage]
    this.setData({
      messageList: messageList,
      scrollIntoView: `msg-${newMessage.id}`
    })
  },

  // 播放语音
  playVoice(e) {
    const voice = e.currentTarget.dataset.voice

    if (voice.isPlaying) {
      wx.stopVoice()
      this.updateVoiceStatus(voice.id, false)
    } else {
      wx.playVoice({
        filePath: voice.voiceUrl,
        success: () => {
          this.updateVoiceStatus(voice.id, false)
        }
      })
      this.updateVoiceStatus(voice.id, true)
    }
  },

  // 更新语音播放状态
  updateVoiceStatus(messageId, isPlaying) {
    const messageList = this.data.messageList.map(msg => {
      if (msg.id === messageId) {
        return { ...msg, isPlaying }
      }
      return msg
    })
    this.setData({ messageList })
  },

  // 显示更多选项
  showMoreOptions() {
    this.setData({ showExtensions: !this.data.showExtensions })
  },

  // 选择图片
  chooseImage() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['camera'],
      success: (res) => {
        this.sendImageMessage(res.tempFilePaths[0])
      }
    })
    this.setData({ showExtensions: false })
  },

  // 从相册选择
  chooseFromAlbum() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album'],
      success: (res) => {
        this.sendImageMessage(res.tempFilePaths[0])
      }
    })
    this.setData({ showExtensions: false })
  },

  // 发送图片消息
  sendImageMessage(imagePath) {
    const newMessage = {
      id: Date.now(),
      type: 'image',
      imageUrl: imagePath,
      isSelf: true,
      avatar: app.globalData.userInfo.avatar,
      timestamp: Date.now()
    }

    const messageList = [...this.data.messageList, newMessage]
    this.setData({
      messageList: messageList,
      scrollIntoView: `msg-${newMessage.id}`
    })
  },

  // 预览图片
  previewImage(e) {
    const url = e.currentTarget.dataset.url
    wx.previewImage({
      urls: [url],
      current: url
    })
  },

  // 发送作业
  sendHomework() {
    wx.navigateTo({
      url: '/pages/homework-create/index'
    })
    this.setData({ showExtensions: false })
  },

  // 发送分析结果
  sendAnalysis() {
    wx.navigateTo({
      url: '/pages/camera-analysis/index?from=chat'
    })
    this.setData({ showExtensions: false })
  },

  // 显示联系人列表
  showContactList() {
    this.setData({ showContactModal: true })
  },

  // 隐藏联系人列表
  hideContactModal() {
    this.setData({ showContactModal: false })
  },

  // 选择联系人
  selectContact(e) {
    const contact = e.currentTarget.dataset.contact
    this.setData({
      currentView: 'chat',
      currentContact: contact,
      showContactModal: false
    })
    this.loadMessages(contact.id)
  },

  // 创建群聊
  createGroup() {
    wx.navigateTo({
      url: '/pages/group-create/index'
    })
  },

  // 跳转到系统通知
  goToNotifications() {
    wx.navigateTo({
      url: '/pages/notifications/index'
    })
  },

  // 跳转到班级公告
  goToAnnouncements() {
    wx.navigateTo({
      url: '/pages/announcements/index'
    })
  },

  // 显示聊天菜单
  showChatMenu() {
    const userInfo = app.globalData.userInfo
    const itemList = ['查看资料', '聊天记录']

    if (userInfo.role === 'teacher') {
      itemList.push('布置作业', '发送评测')
    }

    wx.showActionSheet({
      itemList: itemList,
      success: (res) => {
        switch (res.tapIndex) {
        case 0:
          this.viewProfile()
          break
        case 1:
          this.viewChatHistory()
          break
        case 2:
          if (userInfo.role === 'teacher') {
            this.assignHomework()
          }
          break
        case 3:
          if (userInfo.role === 'teacher') {
            this.sendAssessment()
          }
          break
        }
      }
    })
  },

  // 查看资料
  viewProfile() {
    wx.navigateTo({
      url: `/pages/profile/index?userId=${this.data.currentContact.id}`
    })
  },

  // 查看聊天记录
  viewChatHistory() {
    wx.navigateTo({
      url: `/pages/chat-history/index?contactId=${this.data.currentContact.id}`
    })
  },

  // 布置作业
  assignHomework() {
    wx.navigateTo({
      url: `/pages/homework-assign/index?studentId=${this.data.currentContact.id}`
    })
  },

  // 发送评测
  sendAssessment() {
    wx.navigateTo({
      url: `/pages/assessment-send/index?studentId=${this.data.currentContact.id}`
    })
  },

  // 加载更多消息
  loadMoreMessages() {
    console.log('加载更多历史消息')
    // 实现加载更多历史消息的逻辑
  },

  // 查看作业详情
  viewHomework(e) {
    const homework = e.currentTarget.dataset.homework
    wx.navigateTo({
      url: `/pages/homework-detail/index?homeworkId=${homework.id}`
    })
  }
})
