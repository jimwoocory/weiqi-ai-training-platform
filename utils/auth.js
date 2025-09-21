// utils/auth.js
const { USER_ROLES, PERMISSIONS, STORAGE_KEYS } = require('./constants')

class AuthManager {
  constructor() {
    this.userInfo = null
    this.token = null
    this.permissions = []
    this.init()
  }

  // 初始化
  init() {
    this.token = wx.getStorageSync(STORAGE_KEYS.TOKEN)
    this.userInfo = wx.getStorageSync(STORAGE_KEYS.USER_INFO)
    if (this.userInfo) {
      this.permissions = this.userInfo.permissions || []
    }
  }

  // 登录
  async login(credentials) {
    try {
      const { userAPI } = require('./api')
      const response = await userAPI.login(credentials)

      const { token, userInfo } = response

      // 保存登录信息
      this.token = token
      this.userInfo = userInfo
      this.permissions = userInfo.permissions || []

      wx.setStorageSync(STORAGE_KEYS.TOKEN, token)
      wx.setStorageSync(STORAGE_KEYS.USER_INFO, userInfo)

      return { token, userInfo }
    } catch (error) {
      console.error('登录失败:', error)
      throw error
    }
  }

  // 注册
  async register(userData) {
    try {
      const { userAPI } = require('./api')
      const response = await userAPI.register(userData)

      const { token, userInfo } = response

      // 保存注册后的登录信息
      this.token = token
      this.userInfo = userInfo
      this.permissions = userInfo.permissions || []

      wx.setStorageSync(STORAGE_KEYS.TOKEN, token)
      wx.setStorageSync(STORAGE_KEYS.USER_INFO, userInfo)

      return { token, userInfo }
    } catch (error) {
      console.error('注册失败:', error)
      throw error
    }
  }

  // 登出
  logout() {
    this.token = null
    this.userInfo = null
    this.permissions = []

    wx.removeStorageSync(STORAGE_KEYS.TOKEN)
    wx.removeStorageSync(STORAGE_KEYS.USER_INFO)

    // 跳转到登录页
    wx.reLaunch({
      url: '/pages/login/index'
    })
  }

  // 检查是否已登录
  isLoggedIn() {
    return !!(this.token && this.userInfo)
  }

  // 获取用户信息
  getUserInfo() {
    return this.userInfo
  }

  // 获取用户角色
  getUserRole() {
    return this.userInfo?.role || null
  }

  // 获取用户ID
  getUserId() {
    return this.userInfo?.id || null
  }

  // 获取Token
  getToken() {
    return this.token
  }

  // 更新用户信息
  updateUserInfo(newUserInfo) {
    this.userInfo = { ...this.userInfo, ...newUserInfo }
    this.permissions = this.userInfo.permissions || []
    wx.setStorageSync(STORAGE_KEYS.USER_INFO, this.userInfo)
  }

  // 检查用户角色
  hasRole(role) {
    return this.userInfo?.role === role
  }

  // 检查多个角色
  hasAnyRole(roles) {
    return roles.includes(this.userInfo?.role)
  }

  // 检查权限
  hasPermission(permission) {
    return this.permissions.includes(permission)
  }

  // 检查多个权限
  hasAnyPermission(permissions) {
    return permissions.some(permission => this.permissions.includes(permission))
  }

  // 检查所有权限
  hasAllPermissions(permissions) {
    return permissions.every(permission => this.permissions.includes(permission))
  }

  // 是否为学生
  isStudent() {
    return this.hasRole(USER_ROLES.STUDENT)
  }

  // 是否为老师
  isTeacher() {
    return this.hasRole(USER_ROLES.TEACHER)
  }

  // 是否为管理员
  isAdmin() {
    return this.hasRole(USER_ROLES.ADMIN)
  }

  // 是否为教师或管理员
  isTeacherOrAdmin() {
    return this.hasAnyRole([USER_ROLES.TEACHER, USER_ROLES.ADMIN])
  }

  // 权限检查装饰器
  requireAuth(target, propertyKey, descriptor) {
    const originalMethod = descriptor.value

    descriptor.value = function(...args) {
      if (!this.isLoggedIn()) {
        wx.showToast({
          title: '请先登录',
          icon: 'none'
        })
        wx.navigateTo({
          url: '/pages/login/index'
        })
        return
      }

      return originalMethod.apply(this, args)
    }

    return descriptor
  }

  // 角色检查装饰器
  requireRole(role) {
    return (target, propertyKey, descriptor) => {
      const originalMethod = descriptor.value

      descriptor.value = function(...args) {
        if (!this.hasRole(role)) {
          wx.showToast({
            title: '权限不足',
            icon: 'none'
          })
          return
        }

        return originalMethod.apply(this, args)
      }

      return descriptor
    }
  }

  // 权限检查装饰器
  requirePermission(permission) {
    return (target, propertyKey, descriptor) => {
      const originalMethod = descriptor.value

      descriptor.value = function(...args) {
        if (!this.hasPermission(permission)) {
          wx.showToast({
            title: '权限不足',
            icon: 'none'
          })
          return
        }

        return originalMethod.apply(this, args)
      }

      return descriptor
    }
  }

  // 页面权限检查
  checkPagePermission(pagePath) {
    const pagePermissions = {
      '/pages/teaching/index': [USER_ROLES.TEACHER, USER_ROLES.ADMIN],
      '/pages/analytics/index': [USER_ROLES.TEACHER, USER_ROLES.ADMIN],
      '/pages/admin/index': [USER_ROLES.ADMIN]
    }

    const requiredRoles = pagePermissions[pagePath]
    if (requiredRoles && !this.hasAnyRole(requiredRoles)) {
      wx.showToast({
        title: '权限不足',
        icon: 'none'
      })
      wx.switchTab({
        url: '/pages/index/index'
      })
      return false
    }

    return true
  }

  // 功能权限检查
  checkFeaturePermission(feature) {
    const featurePermissions = {
      'create_homework': [PERMISSIONS.TEACHER_HOMEWORK],
      'grade_homework': [PERMISSIONS.TEACHER_HOMEWORK],
      'manage_students': [PERMISSIONS.TEACHER_STUDENT],
      'view_analytics': [PERMISSIONS.TEACHER_ANALYTICS, PERMISSIONS.ADMIN_ANALYTICS],
      'manage_users': [PERMISSIONS.ADMIN_USER],
      'system_settings': [PERMISSIONS.ADMIN_SYSTEM]
    }

    const requiredPermissions = featurePermissions[feature]
    if (requiredPermissions && !this.hasAnyPermission(requiredPermissions)) {
      return false
    }

    return true
  }

  // 微信授权登录
  async wxLogin() {
    try {
      // 获取微信登录code
      const loginRes = await new Promise((resolve, reject) => {
        wx.login({
          success: resolve,
          fail: reject
        })
      })

      if (!loginRes.code) {
        throw new Error('获取微信登录code失败')
      }

      // 获取用户信息
      const userInfoRes = await new Promise((resolve, reject) => {
        wx.getUserProfile({
          desc: '用于完善用户资料',
          success: resolve,
          fail: reject
        })
      })

      // 发送到后端验证
      const { userAPI } = require('./api')
      const response = await userAPI.wxLogin({
        code: loginRes.code,
        userInfo: userInfoRes.userInfo,
        signature: userInfoRes.signature,
        rawData: userInfoRes.rawData,
        encryptedData: userInfoRes.encryptedData,
        iv: userInfoRes.iv
      })

      const { token, userInfo } = response

      // 保存登录信息
      this.token = token
      this.userInfo = userInfo
      this.permissions = userInfo.permissions || []

      wx.setStorageSync(STORAGE_KEYS.TOKEN, token)
      wx.setStorageSync(STORAGE_KEYS.USER_INFO, userInfo)

      return { token, userInfo }
    } catch (error) {
      console.error('微信登录失败:', error)
      throw error
    }
  }

  // 刷新Token
  async refreshToken() {
    try {
      const { userAPI } = require('./api')
      const response = await userAPI.refreshToken()

      const { token } = response
      this.token = token
      wx.setStorageSync(STORAGE_KEYS.TOKEN, token)

      return token
    } catch (error) {
      console.error('刷新Token失败:', error)
      // Token刷新失败，需要重新登录
      this.logout()
      throw error
    }
  }

  // 检查Token是否过期
  isTokenExpired() {
    if (!this.token) return true

    try {
      // 解析JWT Token
      const payload = JSON.parse(atob(this.token.split('.')[1]))
      const currentTime = Math.floor(Date.now() / 1000)

      return payload.exp < currentTime
    } catch (error) {
      console.error('解析Token失败:', error)
      return true
    }
  }

  // 自动刷新Token
  async autoRefreshToken() {
    if (this.isTokenExpired()) {
      try {
        await this.refreshToken()
      } catch (error) {
        // 刷新失败，跳转登录页
        this.logout()
      }
    }
  }
}

// 创建全局认证管理器实例
const authManager = new AuthManager()

// 页面权限检查中间件
const checkAuth = (options = {}) => {
  return (target, propertyKey, descriptor) => {
    const originalMethod = descriptor.value

    descriptor.value = function(...args) {
      // 检查登录状态
      if (!authManager.isLoggedIn()) {
        wx.showToast({
          title: '请先登录',
          icon: 'none'
        })
        wx.navigateTo({
          url: '/pages/login/index'
        })
        return
      }

      // 检查角色权限
      if (options.roles && !authManager.hasAnyRole(options.roles)) {
        wx.showToast({
          title: '权限不足',
          icon: 'none'
        })
        return
      }

      // 检查功能权限
      if (options.permissions && !authManager.hasAnyPermission(options.permissions)) {
        wx.showToast({
          title: '权限不足',
          icon: 'none'
        })
        return
      }

      return originalMethod.apply(this, args)
    }

    return descriptor
  }
}

module.exports = {
  authManager,
  checkAuth
}
