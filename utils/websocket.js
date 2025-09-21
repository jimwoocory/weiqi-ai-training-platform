// utils/websocket.js

class WebSocketManager {
  constructor() {
    this.socket = null
    this.isConnected = false
    this.reconnectAttempts = 0
    this.maxReconnectAttempts = 5
    this.reconnectInterval = 3000
    this.heartbeatInterval = 30000
    this.heartbeatTimer = null
    this.listeners = new Map()
    this.messageQueue = []
  }

  // 连接WebSocket
  connect(url, protocols) {
    if (this.socket && this.isConnected) {
      console.log('WebSocket已连接')
      return Promise.resolve()
    }

    return new Promise((resolve, reject) => {
      try {
        this.socket = wx.connectSocket({
          url,
          protocols,
          success: () => {
            console.log('WebSocket连接成功')
          },
          fail: (error) => {
            console.error('WebSocket连接失败:', error)
            reject(error)
          }
        })

        // 连接打开
        this.socket.onOpen(() => {
          console.log('WebSocket连接已打开')
          this.isConnected = true
          this.reconnectAttempts = 0
          this.startHeartbeat()
          this.flushMessageQueue()
          this.emit('open')
          resolve()
        })

        // 接收消息
        this.socket.onMessage((res) => {
          try {
            const data = JSON.parse(res.data)
            this.handleMessage(data)
          } catch (error) {
            console.error('解析WebSocket消息失败:', error)
          }
        })

        // 连接关闭
        this.socket.onClose((res) => {
          console.log('WebSocket连接已关闭:', res)
          this.isConnected = false
          this.stopHeartbeat()
          this.emit('close', res)

          // 自动重连
          if (res.code !== 1000 && this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnect(url, protocols)
          }
        })

        // 连接错误
        this.socket.onError((error) => {
          console.error('WebSocket连接错误:', error)
          this.emit('error', error)
        })

      } catch (error) {
        console.error('创建WebSocket连接失败:', error)
        reject(error)
      }
    })
  }

  // 重连
  reconnect(url, protocols) {
    this.reconnectAttempts++
    console.log(`WebSocket重连尝试 ${this.reconnectAttempts}/${this.maxReconnectAttempts}`)

    setTimeout(() => {
      this.connect(url, protocols).catch(() => {
        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
          console.error('WebSocket重连失败，已达到最大重连次数')
          this.emit('reconnectFailed')
        }
      })
    }, this.reconnectInterval * this.reconnectAttempts)
  }

  // 发送消息
  send(data) {
    const message = typeof data === 'string' ? data : JSON.stringify(data)

    if (this.isConnected && this.socket) {
      this.socket.send({
        data: message,
        success: () => {
          console.log('WebSocket消息发送成功')
        },
        fail: (error) => {
          console.error('WebSocket消息发送失败:', error)
          // 将失败的消息加入队列，等待重连后发送
          this.messageQueue.push(message)
        }
      })
    } else {
      // 连接未建立，将消息加入队列
      this.messageQueue.push(message)
      console.log('WebSocket未连接，消息已加入队列')
    }
  }

  // 处理接收到的消息
  handleMessage(data) {
    const { type, payload } = data

    switch (type) {
    case 'heartbeat':
      // 心跳响应
      break
    case 'game_move':
      this.emit('gameMove', payload)
      break
    case 'game_result':
      this.emit('gameResult', payload)
      break
    case 'chat_message':
      this.emit('chatMessage', payload)
      break
    case 'notification':
      this.emit('notification', payload)
      break
    case 'user_online':
      this.emit('userOnline', payload)
      break
    case 'user_offline':
      this.emit('userOffline', payload)
      break
    case 'match_found':
      this.emit('matchFound', payload)
      break
    case 'challenge_received':
      this.emit('challengeReceived', payload)
      break
    default:
      this.emit('message', data)
    }
  }

  // 开始心跳
  startHeartbeat() {
    this.heartbeatTimer = setInterval(() => {
      if (this.isConnected) {
        this.send({
          type: 'heartbeat',
          timestamp: Date.now()
        })
      }
    }, this.heartbeatInterval)
  }

  // 停止心跳
  stopHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer)
      this.heartbeatTimer = null
    }
  }

  // 清空消息队列
  flushMessageQueue() {
    while (this.messageQueue.length > 0) {
      const message = this.messageQueue.shift()
      this.send(message)
    }
  }

  // 关闭连接
  close() {
    if (this.socket) {
      this.socket.close({
        code: 1000,
        reason: '正常关闭'
      })
    }
    this.stopHeartbeat()
    this.isConnected = false
    this.socket = null
  }

  // 添加事件监听器
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, [])
    }
    this.listeners.get(event).push(callback)
  }

  // 移除事件监听器
  off(event, callback) {
    if (this.listeners.has(event)) {
      const callbacks = this.listeners.get(event)
      const index = callbacks.indexOf(callback)
      if (index > -1) {
        callbacks.splice(index, 1)
      }
    }
  }

  // 触发事件
  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => {
        try {
          callback(data)
        } catch (error) {
          console.error(`WebSocket事件处理错误 [${event}]:`, error)
        }
      })
    }
  }

  // 获取连接状态
  getReadyState() {
    return this.socket ? this.socket.readyState : -1
  }

  // 检查是否连接
  isConnected() {
    return this.isConnected
  }
}

// 创建全局WebSocket管理器实例
const wsManager = new WebSocketManager()

// 游戏相关WebSocket方法
const gameWS = {
  // 加入游戏房间
  joinRoom(roomId) {
    wsManager.send({
      type: 'join_room',
      payload: { roomId }
    })
  },

  // 离开游戏房间
  leaveRoom(roomId) {
    wsManager.send({
      type: 'leave_room',
      payload: { roomId }
    })
  },

  // 发送游戏移动
  sendMove(gameId, move) {
    wsManager.send({
      type: 'game_move',
      payload: { gameId, move }
    })
  },

  // 认输
  resign(gameId) {
    wsManager.send({
      type: 'game_resign',
      payload: { gameId }
    })
  },

  // 请求和棋
  requestDraw(gameId) {
    wsManager.send({
      type: 'game_draw_request',
      payload: { gameId }
    })
  },

  // 响应和棋请求
  respondDraw(gameId, accept) {
    wsManager.send({
      type: 'game_draw_response',
      payload: { gameId, accept }
    })
  }
}

// 聊天相关WebSocket方法
const chatWS = {
  // 加入聊天室
  joinChat(chatId) {
    wsManager.send({
      type: 'join_chat',
      payload: { chatId }
    })
  },

  // 离开聊天室
  leaveChat(chatId) {
    wsManager.send({
      type: 'leave_chat',
      payload: { chatId }
    })
  },

  // 发送聊天消息
  sendMessage(chatId, message) {
    wsManager.send({
      type: 'chat_message',
      payload: { chatId, message }
    })
  },

  // 发送输入状态
  sendTyping(chatId, isTyping) {
    wsManager.send({
      type: 'chat_typing',
      payload: { chatId, isTyping }
    })
  }
}

// 匹配相关WebSocket方法
const matchWS = {
  // 开始匹配
  startMatch(gameMode, settings) {
    wsManager.send({
      type: 'start_match',
      payload: { gameMode, settings }
    })
  },

  // 取消匹配
  cancelMatch() {
    wsManager.send({
      type: 'cancel_match',
      payload: {}
    })
  },

  // 发起挑战
  sendChallenge(userId, gameSettings) {
    wsManager.send({
      type: 'send_challenge',
      payload: { userId, gameSettings }
    })
  },

  // 响应挑战
  respondChallenge(challengeId, accept) {
    wsManager.send({
      type: 'respond_challenge',
      payload: { challengeId, accept }
    })
  }
}

// 用户状态相关WebSocket方法
const userWS = {
  // 更新在线状态
  updateStatus(status) {
    wsManager.send({
      type: 'update_status',
      payload: { status }
    })
  },

  // 获取在线用户列表
  getOnlineUsers() {
    wsManager.send({
      type: 'get_online_users',
      payload: {}
    })
  }
}

// 通知相关WebSocket方法
const notificationWS = {
  // 标记通知已读
  markRead(notificationId) {
    wsManager.send({
      type: 'notification_read',
      payload: { notificationId }
    })
  },

  // 获取未读通知数量
  getUnreadCount() {
    wsManager.send({
      type: 'get_unread_count',
      payload: {}
    })
  }
}

module.exports = {
  wsManager,
  gameWS,
  chatWS,
  matchWS,
  userWS,
  notificationWS
}
