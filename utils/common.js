// utils/common.js

// 日期格式化
const formatDate = (date, format = 'YYYY-MM-DD') => {
  if (!date) return ''

  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hour = String(d.getHours()).padStart(2, '0')
  const minute = String(d.getMinutes()).padStart(2, '0')
  const second = String(d.getSeconds()).padStart(2, '0')

  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hour)
    .replace('mm', minute)
    .replace('ss', second)
}

// 日期时间格式化
const formatDateTime = (date) => {
  return formatDate(date, 'YYYY-MM-DD HH:mm:ss')
}

// 相对时间格式化
const formatRelativeTime = (date) => {
  if (!date) return ''

  const now = new Date()
  const target = new Date(date)
  const diff = now - target

  const minute = 60 * 1000
  const hour = 60 * minute
  const day = 24 * hour
  const week = 7 * day
  const month = 30 * day
  const year = 365 * day

  if (diff < minute) {
    return '刚刚'
  } else if (diff < hour) {
    return `${Math.floor(diff / minute)}分钟前`
  } else if (diff < day) {
    return `${Math.floor(diff / hour)}小时前`
  } else if (diff < week) {
    return `${Math.floor(diff / day)}天前`
  } else if (diff < month) {
    return `${Math.floor(diff / week)}周前`
  } else if (diff < year) {
    return `${Math.floor(diff / month)}个月前`
  } else {
    return `${Math.floor(diff / year)}年前`
  }
}

// 数字格式化
const formatNumber = (num, decimals = 0) => {
  if (isNaN(num)) return '0'

  const factor = Math.pow(10, decimals)
  return (Math.round(num * factor) / factor).toLocaleString()
}

// 文件大小格式化
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B'

  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// 时长格式化
const formatDuration = (seconds) => {
  if (!seconds || seconds < 0) return '00:00'

  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = Math.floor(seconds % 60)

  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  } else {
    return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }
}

// 防抖函数
const debounce = (func, wait, immediate = false) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      timeout = null
      if (!immediate) func.apply(this, args)
    }
    const callNow = immediate && !timeout
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
    if (callNow) func.apply(this, args)
  }
}

// 节流函数
const throttle = (func, limit) => {
  let inThrottle
  return function executedFunction(...args) {
    if (!inThrottle) {
      func.apply(this, args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

// 深拷贝
const deepClone = (obj) => {
  if (obj === null || typeof obj !== 'object') return obj
  if (obj instanceof Date) return new Date(obj.getTime())
  if (obj instanceof Array) return obj.map(item => deepClone(item))
  if (typeof obj === 'object') {
    const clonedObj = {}
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        clonedObj[key] = deepClone(obj[key])
      }
    }
    return clonedObj
  }
}

// 生成唯一ID
const generateId = (prefix = '') => {
  const timestamp = Date.now().toString(36)
  const random = Math.random().toString(36).substr(2, 5)
  return prefix + timestamp + random
}

// 验证手机号
const validatePhone = (phone) => {
  const phoneRegex = /^1[3-9]\d{9}$/
  return phoneRegex.test(phone)
}

// 验证邮箱
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// 验证身份证号
const validateIdCard = (idCard) => {
  const idCardRegex = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/
  return idCardRegex.test(idCard)
}

// 获取文件扩展名
const getFileExtension = (filename) => {
  return filename.slice((filename.lastIndexOf('.') - 1 >>> 0) + 2)
}

// 获取文件名（不含扩展名）
const getFileName = (filename) => {
  return filename.replace(/\.[^/.]+$/, '')
}

// 数组去重
const uniqueArray = (arr, key) => {
  if (key) {
    const seen = new Set()
    return arr.filter(item => {
      const value = item[key]
      if (seen.has(value)) {
        return false
      }
      seen.add(value)
      return true
    })
  }
  return [...new Set(arr)]
}

// 数组分组
const groupBy = (arr, key) => {
  return arr.reduce((groups, item) => {
    const group = item[key]
    groups[group] = groups[group] || []
    groups[group].push(item)
    return groups
  }, {})
}

// 数组排序
const sortBy = (arr, key, order = 'asc') => {
  return arr.sort((a, b) => {
    const aVal = a[key]
    const bVal = b[key]

    if (order === 'desc') {
      return bVal > aVal ? 1 : bVal < aVal ? -1 : 0
    }
    return aVal > bVal ? 1 : aVal < bVal ? -1 : 0
  })
}

// 获取URL参数
const getUrlParams = (url) => {
  const params = {}
  const urlSearchParams = new URLSearchParams(url.split('?')[1])
  for (const [key, value] of urlSearchParams) {
    params[key] = value
  }
  return params
}

// 构建URL参数
const buildUrlParams = (params) => {
  const searchParams = new URLSearchParams()
  for (const key in params) {
    if (params[key] !== null && params[key] !== undefined) {
      searchParams.append(key, params[key])
    }
  }
  return searchParams.toString()
}

// 存储操作
const storage = {
  set: (key, value, expire) => {
    const data = {
      value,
      expire: expire ? Date.now() + expire * 1000 : null
    }
    wx.setStorageSync(key, JSON.stringify(data))
  },

  get: (key) => {
    try {
      const data = JSON.parse(wx.getStorageSync(key) || '{}')
      if (data.expire && Date.now() > data.expire) {
        wx.removeStorageSync(key)
        return null
      }
      return data.value
    } catch (error) {
      return wx.getStorageSync(key)
    }
  },

  remove: (key) => {
    wx.removeStorageSync(key)
  },

  clear: () => {
    wx.clearStorageSync()
  }
}

// 权限检查
const checkPermission = (permission) => {
  return new Promise((resolve, reject) => {
    wx.getSetting({
      success: (res) => {
        if (res.authSetting[permission]) {
          resolve(true)
        } else {
          wx.authorize({
            scope: permission,
            success: () => resolve(true),
            fail: () => resolve(false)
          })
        }
      },
      fail: () => reject(false)
    })
  })
}

// 显示确认对话框
const showConfirm = (title, content) => {
  return new Promise((resolve) => {
    wx.showModal({
      title,
      content,
      success: (res) => {
        resolve(res.confirm)
      }
    })
  })
}

// 显示操作菜单
const showActionSheet = (itemList) => {
  return new Promise((resolve, reject) => {
    wx.showActionSheet({
      itemList,
      success: (res) => resolve(res.tapIndex),
      fail: reject
    })
  })
}

// 复制到剪贴板
const copyToClipboard = (text) => {
  return new Promise((resolve, reject) => {
    wx.setClipboardData({
      data: text,
      success: () => {
        wx.showToast({
          title: '复制成功',
          icon: 'success'
        })
        resolve()
      },
      fail: reject
    })
  })
}

// 拨打电话
const makePhoneCall = (phoneNumber) => {
  return new Promise((resolve, reject) => {
    wx.makePhoneCall({
      phoneNumber,
      success: resolve,
      fail: reject
    })
  })
}

// 预览图片
const previewImage = (urls, current = 0) => {
  wx.previewImage({
    urls,
    current: typeof current === 'number' ? urls[current] : current
  })
}

// 保存图片到相册
const saveImageToPhotosAlbum = (filePath) => {
  return new Promise((resolve, reject) => {
    wx.saveImageToPhotosAlbum({
      filePath,
      success: () => {
        wx.showToast({
          title: '保存成功',
          icon: 'success'
        })
        resolve()
      },
      fail: (error) => {
        if (error.errMsg.includes('auth deny')) {
          wx.showModal({
            title: '提示',
            content: '需要您授权保存相册',
            showCancel: false,
            success: () => {
              wx.openSetting()
            }
          })
        }
        reject(error)
      }
    })
  })
}

// 获取系统信息
const getSystemInfo = () => {
  return new Promise((resolve, reject) => {
    wx.getSystemInfo({
      success: resolve,
      fail: reject
    })
  })
}

// 获取网络状态
const getNetworkType = () => {
  return new Promise((resolve, reject) => {
    wx.getNetworkType({
      success: resolve,
      fail: reject
    })
  })
}

// 震动反馈
const vibrateShort = () => {
  wx.vibrateShort({
    type: 'medium'
  })
}

const vibrateLong = () => {
  wx.vibrateLong()
}

module.exports = {
  formatDate,
  formatDateTime,
  formatRelativeTime,
  formatNumber,
  formatFileSize,
  formatDuration,
  debounce,
  throttle,
  deepClone,
  generateId,
  validatePhone,
  validateEmail,
  validateIdCard,
  getFileExtension,
  getFileName,
  uniqueArray,
  groupBy,
  sortBy,
  getUrlParams,
  buildUrlParams,
  storage,
  checkPermission,
  showConfirm,
  showActionSheet,
  copyToClipboard,
  makePhoneCall,
  previewImage,
  saveImageToPhotosAlbum,
  getSystemInfo,
  getNetworkType,
  vibrateShort,
  vibrateLong
}
