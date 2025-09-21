import store from './store/index'

// 应用实例类型定义
interface IAppOption {
  globalData: {
    userInfo?: WechatMiniprogram.UserInfo
    token?: string
    userRole?: string
    isLogin?: boolean
  }
  userInfoReadyCallback?: WechatMiniprogram.GetUserInfoSuccessCallback
  login(): void
  loadUserInfo(): void
  checkUpdate(): void
  reportError(error: string): void
  getUserInfo(): Promise<WechatMiniprogram.UserInfo>
  setUserInfo(userInfo: WechatMiniprogram.UserInfo, token?: string): void
  clearUserInfo(): void
}

App<IAppOption>({
  globalData: {
    userInfo: undefined,
    token: undefined,
    userRole: undefined,
    isLogin: false
  },

  onLaunch() {
    console.log('棋迹成长中心启动')

    // 初始化应用store
    store.appStore.init()

    // 展示本地存储能力
    const logs = wx.getStorageSync('logs') || []
    logs.unshift(Date.now())
    wx.setStorageSync('logs', logs)

    // 登录
    this.login()
  },

  onShow() {
    console.log('小程序显示')

    // 检查更新
    this.checkUpdate()
  },

  onHide() {
    console.log('小程序隐藏')
  },

  onError(msg) {
    console.error('小程序错误:', msg)

    // 错误上报
    this.reportError(msg)
  },

  // 登录处理
  login() {
    wx.login({
      success: (res) => {
        if (res.code) {
          console.log('登录成功，code:', res.code)
          // 发送 res.code 到后台换取 openId, sessionKey, unionId
          // 这里暂时使用本地存储的用户信息
          this.loadUserInfo()
        } else {
          console.error('登录失败:', res.errMsg)
        }
      },
      fail: (err) => {
        console.error('登录失败:', err)
      }
    })
  },

  // 加载用户信息
  loadUserInfo() {
    try {
      const userInfo = wx.getStorageSync('userInfo')
      const token = wx.getStorageSync('token')

      if (userInfo && token) {
        this.globalData.userInfo = userInfo
        this.globalData.token = token
        this.globalData.isLogin = true

        // 同步到store - 转换用户信息格式
        const storeUserInfo = {
          id: userInfo.nickName || '',
          openid: '',
          nickname: userInfo.nickName || '',
          avatar: userInfo.avatarUrl || '',
          gender: userInfo.gender || 0,
          city: userInfo.city || '',
          province: userInfo.province || '',
          country: userInfo.country || '',
          role: 'student' as any,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
        store.userStore.login(storeUserInfo, token)

        console.log('用户信息加载成功')
      }
    } catch (error) {
      console.error('加载用户信息失败:', error)
    }
  },

  // 检查更新
  checkUpdate() {
    if (wx.canIUse('getUpdateManager')) {
      const updateManager = wx.getUpdateManager()

      updateManager.onCheckForUpdate((res) => {
        if (res.hasUpdate) {
          console.log('发现新版本')

          updateManager.onUpdateReady(() => {
            wx.showModal({
              title: '更新提示',
              content: '新版本已经准备好，是否重启应用？',
              success: (modalRes) => {
                if (modalRes.confirm) {
                  updateManager.applyUpdate()
                }
              }
            })
          })

          updateManager.onUpdateFailed(() => {
            console.error('新版本下载失败')
          })
        }
      })
    }
  },

  // 错误上报
  reportError(error: string) {
    // 这里可以集成错误监控服务
    console.error('应用错误上报:', error)

    // 可以发送到后台服务器
    // wx.request({
    //   url: 'https://your-api.com/error-report',
    //   method: 'POST',
    //   data: {
    //     error: error,
    //     timestamp: Date.now(),
    //     userAgent: wx.getSystemInfoSync()
    //   }
    // })
  },

  // 获取用户信息
  getUserInfo(): Promise<WechatMiniprogram.UserInfo> {
    return new Promise((resolve, reject) => {
      if (this.globalData.userInfo) {
        resolve(this.globalData.userInfo)
      } else {
        // 由于getUserInfo已废弃，这里使用getUserProfile
        wx.getUserProfile({
          desc: '用于完善会员资料',
          success: (res) => {
            this.globalData.userInfo = res.userInfo
            resolve(res.userInfo)

            // 触发回调
            if (this.userInfoReadyCallback) {
              this.userInfoReadyCallback(res)
            }
          },
          fail: reject
        })
      }
    })
  },

  // 设置用户信息
  setUserInfo(userInfo: WechatMiniprogram.UserInfo, token?: string) {
    this.globalData.userInfo = userInfo
    this.globalData.isLogin = true

    if (token) {
      this.globalData.token = token
    }

    // 存储到本地
    try {
      wx.setStorageSync('userInfo', userInfo)
      if (token) {
        wx.setStorageSync('token', token)
      }

      // 同步到store - 转换用户信息格式
      const storeUserInfo = {
        id: userInfo.nickName || '',
        openid: '',
        nickname: userInfo.nickName || '',
        avatar: userInfo.avatarUrl || '',
        gender: userInfo.gender || 0,
        city: userInfo.city || '',
        province: userInfo.province || '',
        country: userInfo.country || '',
        role: 'student' as any,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      store.userStore.login(storeUserInfo, token || '')

    } catch (error) {
      console.error('保存用户信息失败:', error)
    }
  },

  // 清除用户信息
  clearUserInfo() {
    this.globalData.userInfo = undefined
    this.globalData.token = undefined
    this.globalData.isLogin = false

    // 清除本地存储
    wx.removeStorageSync('userInfo')
    wx.removeStorageSync('token')

    // 同步到store
    store.userStore.logout()
  }
})
