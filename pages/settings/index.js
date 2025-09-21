// pages/settings/index.js
const { userAPI } = require('../../utils/api')
const { formatFileSize } = require('../../utils/common')

Page({
  data: {
    userInfo: {},
    notificationSettings: {
      evaluation: true,
      study: true,
      system: false
    },
    privacySettings: {
      publicEvaluations: false,
      dataAnalysis: true
    },
    appSettings: {
      autoSave: true,
      highQuality: false
    },
    currentLanguage: '简体中文',
    appVersion: '1.0.0',
    cacheSize: '0MB',

    // 弹窗状态
    showNicknameModal: false,
    showLanguageModal: false,
    editNicknameValue: ''
  },

  onLoad() {
    this.loadUserInfo()
    this.loadSettings()
    this.calculateCacheSize()
  },

  // 加载用户信息
  async loadUserInfo() {
    try {
      const userInfo = await userAPI.getUserInfo()
      this.setData({ userInfo })
    } catch (error) {
      console.error('加载用户信息失败:', error)
      // 从本地存储获取
      const localUserInfo = wx.getStorageSync('userInfo')
      if (localUserInfo) {
        this.setData({ userInfo: localUserInfo })
      }
    }
  },

  // 加载设置
  loadSettings() {
    // 从本地存储加载设置
    const notificationSettings = wx.getStorageSync('notificationSettings') || this.data.notificationSettings
    const privacySettings = wx.getStorageSync('privacySettings') || this.data.privacySettings
    const appSettings = wx.getStorageSync('appSettings') || this.data.appSettings
    const currentLanguage = wx.getStorageSync('currentLanguage') || '简体中文'

    this.setData({
      notificationSettings,
      privacySettings,
      appSettings,
      currentLanguage
    })
  },

  // 计算缓存大小
  calculateCacheSize() {
    try {
      const fs = wx.getFileSystemManager()
      const stats = fs.statSync(wx.env.USER_DATA_PATH)
      const size = formatFileSize(stats.size || 0)
      this.setData({ cacheSize: size })
    } catch (error) {
      console.error('计算缓存大小失败:', error)
      this.setData({ cacheSize: '0MB' })
    }
  },

  // 编辑昵称
  editNickname() {
    this.setData({
      showNicknameModal: true,
      editNicknameValue: this.data.userInfo.nickname || ''
    })
  },

  // 隐藏昵称编辑弹窗
  hideNicknameModal() {
    this.setData({
      showNicknameModal: false,
      editNicknameValue: ''
    })
  },

  // 昵称输入
  onNicknameInput(e) {
    this.setData({
      editNicknameValue: e.detail.value
    })
  },

  // 保存昵称
  async saveNickname() {
    const nickname = this.data.editNicknameValue.trim()

    if (!nickname) {
      wx.showToast({
        title: '请输入昵称',
        icon: 'none'
      })
      return
    }

    try {
      wx.showLoading({ title: '保存中...' })

      await userAPI.updateUserInfo({ nickname })

      // 更新本地数据
      const updatedUserInfo = {
        ...this.data.userInfo,
        nickname
      }

      this.setData({
        userInfo: updatedUserInfo,
        showNicknameModal: false
      })

      // 更新本地存储
      wx.setStorageSync('userInfo', updatedUserInfo)

      wx.hideLoading()
      wx.showToast({
        title: '保存成功',
        icon: 'success'
      })

    } catch (error) {
      wx.hideLoading()
      wx.showToast({
        title: '保存失败',
        icon: 'none'
      })
      console.error('保存昵称失败:', error)
    }
  },

  // 编辑手机号
  editPhone() {
    wx.navigateTo({
      url: '/pages/bind-phone/index'
    })
  },

  // 编辑邮箱
  editEmail() {
    wx.navigateTo({
      url: '/pages/bind-email/index'
    })
  },

  // 选择机构
  selectOrganization() {
    wx.navigateTo({
      url: '/pages/select-organization/index'
    })
  },

  // 切换通知设置
  async toggleNotification(e) {
    const type = e.currentTarget.dataset.type
    const enabled = e.detail.value

    try {
      const newSettings = {
        ...this.data.notificationSettings,
        [type]: enabled
      }

      // 更新服务器设置
      await userAPI.updateNotificationSettings(newSettings)

      // 更新本地设置
      this.setData({
        notificationSettings: newSettings
      })

      wx.setStorageSync('notificationSettings', newSettings)

    } catch (error) {
      console.error('更新通知设置失败:', error)
      // 恢复开关状态
      this.setData({
        [`notificationSettings.${type}`]: !enabled
      })
      wx.showToast({
        title: '设置失败',
        icon: 'none'
      })
    }
  },

  // 切换隐私设置
  async togglePrivacy(e) {
    const type = e.currentTarget.dataset.type
    const enabled = e.detail.value

    try {
      const newSettings = {
        ...this.data.privacySettings,
        [type]: enabled
      }

      // 更新服务器设置
      await userAPI.updatePrivacySettings(newSettings)

      // 更新本地设置
      this.setData({
        privacySettings: newSettings
      })

      wx.setStorageSync('privacySettings', newSettings)

    } catch (error) {
      console.error('更新隐私设置失败:', error)
      // 恢复开关状态
      this.setData({
        [`privacySettings.${type}`]: !enabled
      })
      wx.showToast({
        title: '设置失败',
        icon: 'none'
      })
    }
  },

  // 切换应用设置
  toggleAppSetting(e) {
    const type = e.currentTarget.dataset.type
    const enabled = e.detail.value

    const newSettings = {
      ...this.data.appSettings,
      [type]: enabled
    }

    this.setData({
      appSettings: newSettings
    })

    wx.setStorageSync('appSettings', newSettings)

    wx.showToast({
      title: '设置已保存',
      icon: 'success'
    })
  },

  // 查看隐私政策
  viewPrivacyPolicy() {
    wx.navigateTo({
      url: '/pages/privacy-policy/index'
    })
  },

  // 选择语言
  selectLanguage() {
    this.setData({
      showLanguageModal: true
    })
  },

  // 隐藏语言选择弹窗
  hideLanguageModal() {
    this.setData({
      showLanguageModal: false
    })
  },

  // 选择语言选项
  selectLanguageOption(e) {
    const lang = e.currentTarget.dataset.lang

    this.setData({
      currentLanguage: lang,
      showLanguageModal: false
    })

    wx.setStorageSync('currentLanguage', lang)

    wx.showToast({
      title: '语言已切换',
      icon: 'success'
    })
  },

  // 清除缓存
  clearCache() {
    wx.showModal({
      title: '清除缓存',
      content: '确定要清除所有缓存数据吗？这不会影响您的评测记录。',
      success: (res) => {
        if (res.confirm) {
          this.performClearCache()
        }
      }
    })
  },

  // 执行清除缓存
  performClearCache() {
    try {
      wx.showLoading({ title: '清除中...' })

      // 清除图片缓存
      wx.clearStorage()

      // 清除文件缓存
      const fs = wx.getFileSystemManager()
      try {
        fs.rmdirSync(wx.env.USER_DATA_PATH, true)
      } catch (error) {
        console.log('清除文件缓存失败:', error)
      }

      // 重新计算缓存大小
      this.calculateCacheSize()

      wx.hideLoading()
      wx.showToast({
        title: '清除成功',
        icon: 'success'
      })

    } catch (error) {
      wx.hideLoading()
      wx.showToast({
        title: '清除失败',
        icon: 'none'
      })
      console.error('清除缓存失败:', error)
    }
  },

  // 检查更新
  checkUpdate() {
    wx.showLoading({ title: '检查中...' })

    // 检查小程序更新
    const updateManager = wx.getUpdateManager()

    updateManager.onCheckForUpdate((res) => {
      wx.hideLoading()
      if (res.hasUpdate) {
        wx.showModal({
          title: '发现新版本',
          content: '发现新版本，是否立即更新？',
          success: (modalRes) => {
            if (modalRes.confirm) {
              wx.showLoading({ title: '下载中...' })
              updateManager.onUpdateReady(() => {
                wx.hideLoading()
                wx.showModal({
                  title: '更新完成',
                  content: '新版本已下载完成，是否立即重启应用？',
                  success: (restartRes) => {
                    if (restartRes.confirm) {
                      updateManager.applyUpdate()
                    }
                  }
                })
              })

              updateManager.onUpdateFailed(() => {
                wx.hideLoading()
                wx.showToast({
                  title: '更新失败',
                  icon: 'none'
                })
              })
            }
          }
        })
      } else {
        wx.showToast({
          title: '已是最新版本',
          icon: 'success'
        })
      }
    })
  },

  // 查看用户协议
  viewUserAgreement() {
    wx.navigateTo({
      url: '/pages/user-agreement/index'
    })
  },

  // 联系客服
  contactSupport() {
    wx.showModal({
      title: '联系客服',
      content: '请选择联系方式',
      showCancel: true,
      cancelText: '在线客服',
      confirmText: '电话客服',
      success: (res) => {
        if (res.confirm) {
          // 拨打客服电话
          wx.makePhoneCall({
            phoneNumber: '400-123-4567'
          })
        } else if (res.cancel) {
          // 打开在线客服
          wx.navigateTo({
            url: '/pages/customer-service/index'
          })
        }
      }
    })
  },

  // 给应用评分
  rateApp() {
    wx.showModal({
      title: '给我们评分',
      content: '如果您觉得我们的应用不错，请在应用商店给我们好评！',
      confirmText: '去评分',
      success: (res) => {
        if (res.confirm) {
          // 这里可以跳转到应用商店评分页面
          wx.showToast({
            title: '感谢您的支持',
            icon: 'success'
          })
        }
      }
    })
  },

  // 导出数据
  async exportData() {
    try {
      wx.showLoading({ title: '导出中...' })

      const data = await userAPI.exportUserData()

      // 生成文件
      const fs = wx.getFileSystemManager()
      const fileName = `weiqi_data_${Date.now()}.json`
      const filePath = `${wx.env.USER_DATA_PATH}/${fileName}`

      fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8')

      wx.hideLoading()

      // 分享文件
      wx.shareFileMessage({
        filePath,
        fileName,
        success: () => {
          wx.showToast({
            title: '导出成功',
            icon: 'success'
          })
        },
        fail: () => {
          wx.showToast({
            title: '分享失败',
            icon: 'none'
          })
        }
      })

    } catch (error) {
      wx.hideLoading()
      wx.showToast({
        title: '导出失败',
        icon: 'none'
      })
      console.error('导出数据失败:', error)
    }
  },

  // 删除账户
  deleteAccount() {
    wx.showModal({
      title: '删除账户',
      content: '删除账户将永久清除您的所有数据，此操作不可恢复。确定要继续吗？',
      confirmText: '确定删除',
      confirmColor: '#ff4d4f',
      success: (res) => {
        if (res.confirm) {
          this.confirmDeleteAccount()
        }
      }
    })
  },

  // 确认删除账户
  async confirmDeleteAccount() {
    try {
      wx.showLoading({ title: '删除中...' })

      await userAPI.deleteAccount()

      // 清除本地数据
      wx.clearStorageSync()

      wx.hideLoading()

      wx.showModal({
        title: '账户已删除',
        content: '您的账户和所有数据已被永久删除',
        showCancel: false,
        success: () => {
          wx.reLaunch({
            url: '/pages/login/index'
          })
        }
      })

    } catch (error) {
      wx.hideLoading()
      wx.showToast({
        title: '删除失败',
        icon: 'none'
      })
      console.error('删除账户失败:', error)
    }
  }
})
