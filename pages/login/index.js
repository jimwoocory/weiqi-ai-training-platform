// pages/login/index.js
const app = getApp()

Page({
  data: {
    selectedRole: '',
    isLoading: false,
    version: '1.0.0'
  },

  onLoad(options) {
    console.log('登录页面加载')

    // 检查是否已经登录
    this.checkLoginStatus()
  },

  // 检查登录状态
  checkLoginStatus() {
    const userInfo = app.getUserInfo()
    if (userInfo) {
      // 已登录，跳转到首页
      wx.reLaunch({
        url: '/pages/home/index'
      })
    }
  },

  // 选择角色
  selectRole(e) {
    const role = e.currentTarget.dataset.role
    this.setData({
      selectedRole: role
    })
  },

  // 微信登录
  async handleWechatLogin(e) {
    if (!this.data.selectedRole) {
      wx.showToast({
        title: '请先选择身份',
        icon: 'none'
      })
      return
    }

    const userInfo = e.detail.userInfo
    if (!userInfo) {
      wx.showToast({
        title: '登录已取消',
        icon: 'none'
      })
      return
    }

    this.setData({ isLoading: true })

    try {
      // 获取微信登录凭证
      const loginRes = await this.wxLogin()

      // 调用后端登录接口
      const loginData = await this.loginToServer({
        code: loginRes.code,
        userInfo: userInfo,
        role: this.data.selectedRole
      })

      // 保存登录信息
      wx.setStorageSync('token', loginData.token)
      app.setUserInfo(loginData.userInfo)

      wx.showToast({
        title: '登录成功',
        icon: 'success'
      })

      // 跳转到首页
      setTimeout(() => {
        wx.reLaunch({
          url: '/pages/home/index'
        })
      }, 1500)

    } catch (error) {
      console.error('登录失败:', error)
      wx.showToast({
        title: error.message || '登录失败',
        icon: 'none'
      })
    } finally {
      this.setData({ isLoading: false })
    }
  },

  // 微信登录
  wxLogin() {
    return new Promise((resolve, reject) => {
      wx.login({
        success: resolve,
        fail: reject
      })
    })
  },

  // 服务器登录
  async loginToServer(data) {
    return app.request({
      url: '/auth/wechat-login',
      method: 'POST',
      data: data
    })
  },

  // 游客登录
  guestLogin() {
    if (!this.data.selectedRole) {
      wx.showToast({
        title: '请先选择身份',
        icon: 'none'
      })
      return
    }

    // 创建游客用户信息
    const guestUserInfo = {
      id: 'guest_' + Date.now(),
      nickname: '游客用户',
      avatar: '/images/default-avatar.png',
      role: this.data.selectedRole,
      isGuest: true,
      institutionId: 'demo_institution'
    }

    // 保存游客信息
    app.setUserInfo(guestUserInfo)
    wx.setStorageSync('token', 'guest_token')

    wx.showToast({
      title: '进入游客模式',
      icon: 'success'
    })

    // 跳转到首页
    setTimeout(() => {
      wx.reLaunch({
        url: '/pages/home/index'
      })
    }, 1500)
  },

  // 显示隐私政策
  showPrivacy() {
    wx.showModal({
      title: '隐私政策',
      content: '我们重视您的隐私保护，详细的隐私政策请访问官网查看。',
      showCancel: false
    })
  },

  // 显示服务条款
  showTerms() {
    wx.showModal({
      title: '服务条款',
      content: '使用本小程序即表示您同意我们的服务条款，详细条款请访问官网查看。',
      showCancel: false
    })
  }
})
