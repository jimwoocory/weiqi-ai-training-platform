import { BehaviorWithStore } from 'mobx-miniprogram-bindings'
import store from '../store/index'

// 创建页面行为，自动绑定store
export const createStoreBehavior = (storeBindings: any) => {
  return BehaviorWithStore({
    storeBindings: {
      store,
      fields: storeBindings.fields || [],
      actions: storeBindings.actions || []
    }
  })
}

// 页面mixin，提供store访问
export const pageStoreMixin = {
  onLoad() {
    // 确保store已初始化
    if (!store.appStore.isReady) {
      store.appStore.init()
    }
  },

  // 便捷方法：获取用户信息
  getUserInfo() {
    return store.userStore.userInfo
  },

  // 便捷方法：检查登录状态
  checkLogin() {
    if (!store.userStore.isLogin) {
      wx.showModal({
        title: '提示',
        content: '请先登录',
        confirmText: '去登录',
        success: (res) => {
          if (res.confirm) {
            wx.navigateTo({
              url: '/pages/login/index'
            })
          }
        }
      })
      return false
    }
    return true
  },

  // 便捷方法：显示加载状态
  showLoading(title = '加载中...') {
    wx.showLoading({ title, mask: true })
  },

  // 便捷方法：隐藏加载状态
  hideLoading() {
    wx.hideLoading()
  },

  // 便捷方法：显示成功提示
  showSuccess(title: string) {
    wx.showToast({
      title,
      icon: 'success',
      duration: 2000
    })
  },

  // 便捷方法：显示错误提示
  showError(title: string) {
    wx.showToast({
      title,
      icon: 'error',
      duration: 2000
    })
  },

  // 便捷方法：显示普通提示
  showToast(title: string) {
    wx.showToast({
      title,
      icon: 'none',
      duration: 2000
    })
  }
}

// 组件mixin，提供store访问
export const componentStoreMixin = {
  lifetimes: {
    attached() {
      // 确保store已初始化
      if (!store.appStore.isReady) {
        store.appStore.init()
      }
    }
  },

  methods: {
    // 便捷方法：获取用户信息
    getUserInfo() {
      return store.userStore.userInfo
    },

    // 便捷方法：检查登录状态
    checkLogin() {
      return store.userStore.isLogin
    },

    // 便捷方法：触发事件
    triggerEvent(name: string, detail?: any) {
      this.triggerEvent(name, detail)
    }
  }
}

// 类型安全的store访问器
export const useStore = () => store

// 响应式数据绑定助手
export const storeBindings = {
  // 用户相关绑定
  user: {
    fields: ['userInfo', 'isLogin', 'isLoading'],
    actions: ['login', 'logout', 'updateUserInfo']
  },

  // 评测相关绑定
  evaluation: {
    fields: ['currentEvaluation', 'evaluationHistory', 'isAnalyzing', 'analysisProgress'],
    actions: ['addEvaluation', 'setAnalyzing', 'setAnalysisProgress']
  },

  // 设置相关绑定
  settings: {
    fields: ['settings'],
    actions: ['updateSettings', 'updateNotifications', 'updatePrivacy']
  },

  // 应用相关绑定
  app: {
    fields: ['isReady', 'networkStatus', 'systemInfo'],
    actions: ['setNetworkStatus']
  }
}

export default {
  createStoreBehavior,
  pageStoreMixin,
  componentStoreMixin,
  useStore,
  storeBindings
}
