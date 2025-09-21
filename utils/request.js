// utils/request.js

// API 基础配置
const API_BASE = 'https://api.weiqi-training.com'

// 请求拦截器
const request = (options) => {
  return new Promise((resolve, reject) => {
    // 显示加载提示
    if (options.showLoading !== false) {
      wx.showLoading({
        title: options.loadingTitle || '加载中...',
        mask: true
      })
    }

    // 获取token
    const token = wx.getStorageSync('token')

    // 设置请求头
    const header = {
      'Content-Type': 'application/json',
      ...options.header
    }

    if (token) {
      header['Authorization'] = `Bearer ${token}`
    }

    // 发起请求
    wx.request({
      url: `${API_BASE}${options.url}`,
      method: options.method || 'GET',
      data: options.data || {},
      header,
      timeout: options.timeout || 10000,
      success: (res) => {
        // 隐藏加载提示
        if (options.showLoading !== false) {
          wx.hideLoading()
        }

        const { statusCode, data } = res

        // HTTP状态码检查
        if (statusCode >= 200 && statusCode < 300) {
          // 业务状态码检查
          if (data.code === 200) {
            resolve(data.data)
          } else {
            handleBusinessError(data, options)
            reject(new Error(data.message || '请求失败'))
          }
        } else {
          handleHttpError(statusCode, options)
          reject(new Error(`HTTP ${statusCode}`))
        }
      },
      fail: (error) => {
        // 隐藏加载提示
        if (options.showLoading !== false) {
          wx.hideLoading()
        }

        handleNetworkError(error, options)
        reject(error)
      }
    })
  })
}

// 处理业务错误
const handleBusinessError = (data, options) => {
  const { code, message } = data

  switch (code) {
  case 401:
    // 未授权，清除token并跳转登录
    wx.removeStorageSync('token')
    wx.removeStorageSync('userInfo')
    wx.reLaunch({
      url: '/pages/login/index'
    })
    break
  case 403:
    // 权限不足
    if (options.showError !== false) {
      wx.showToast({
        title: message || '权限不足',
        icon: 'none',
        duration: 2000
      })
    }
    break
  case 404:
    // 资源不存在
    if (options.showError !== false) {
      wx.showToast({
        title: message || '资源不存在',
        icon: 'none',
        duration: 2000
      })
    }
    break
  case 422:
    // 参数验证失败
    if (options.showError !== false) {
      wx.showToast({
        title: message || '参数错误',
        icon: 'none',
        duration: 2000
      })
    }
    break
  case 500:
    // 服务器错误
    if (options.showError !== false) {
      wx.showToast({
        title: message || '服务器错误',
        icon: 'none',
        duration: 2000
      })
    }
    break
  default:
    // 其他业务错误
    if (options.showError !== false) {
      wx.showToast({
        title: message || '操作失败',
        icon: 'none',
        duration: 2000
      })
    }
  }
}

// 处理HTTP错误
const handleHttpError = (statusCode, options) => {
  let message = '网络错误'

  switch (statusCode) {
  case 400:
    message = '请求参数错误'
    break
  case 401:
    message = '未授权访问'
    break
  case 403:
    message = '禁止访问'
    break
  case 404:
    message = '请求地址不存在'
    break
  case 408:
    message = '请求超时'
    break
  case 500:
    message = '服务器内部错误'
    break
  case 502:
    message = '网关错误'
    break
  case 503:
    message = '服务不可用'
    break
  case 504:
    message = '网关超时'
    break
  default:
    message = `网络错误 ${statusCode}`
  }

  if (options.showError !== false) {
    wx.showToast({
      title: message,
      icon: 'none',
      duration: 2000
    })
  }
}

// 处理网络错误
const handleNetworkError = (error, options) => {
  console.error('网络请求失败:', error)

  let message = '网络连接失败'

  if (error.errMsg) {
    if (error.errMsg.includes('timeout')) {
      message = '请求超时，请检查网络连接'
    } else if (error.errMsg.includes('fail')) {
      message = '网络连接失败，请检查网络设置'
    }
  }

  if (options.showError !== false) {
    wx.showToast({
      title: message,
      icon: 'none',
      duration: 2000
    })
  }
}

// GET请求封装
const get = (url, data = {}, options = {}) => {
  return request({
    url,
    method: 'GET',
    data,
    ...options
  })
}

// POST请求封装
const post = (url, data = {}, options = {}) => {
  return request({
    url,
    method: 'POST',
    data,
    ...options
  })
}

// PUT请求封装
const put = (url, data = {}, options = {}) => {
  return request({
    url,
    method: 'PUT',
    data,
    ...options
  })
}

// DELETE请求封装
const del = (url, data = {}, options = {}) => {
  return request({
    url,
    method: 'DELETE',
    data,
    ...options
  })
}

// 文件上传封装
const upload = (url, filePath, formData = {}, options = {}) => {
  return new Promise((resolve, reject) => {
    // 显示上传进度
    if (options.showProgress !== false) {
      wx.showLoading({
        title: '上传中...',
        mask: true
      })
    }

    const token = wx.getStorageSync('token')
    const header = {
      ...options.header
    }

    if (token) {
      header['Authorization'] = `Bearer ${token}`
    }

    const uploadTask = wx.uploadFile({
      url: `${API_BASE}${url}`,
      filePath,
      name: options.name || 'file',
      formData,
      header,
      success: (res) => {
        if (options.showProgress !== false) {
          wx.hideLoading()
        }

        try {
          const data = JSON.parse(res.data)
          if (data.code === 200) {
            resolve(data.data)
          } else {
            handleBusinessError(data, options)
            reject(new Error(data.message))
          }
        } catch (error) {
          reject(new Error('响应数据解析失败'))
        }
      },
      fail: (error) => {
        if (options.showProgress !== false) {
          wx.hideLoading()
        }

        handleNetworkError(error, options)
        reject(error)
      }
    })

    // 监听上传进度
    if (options.onProgress) {
      uploadTask.onProgressUpdate(options.onProgress)
    }

    return uploadTask
  })
}

// 文件下载封装
const download = (url, options = {}) => {
  return new Promise((resolve, reject) => {
    if (options.showProgress !== false) {
      wx.showLoading({
        title: '下载中...',
        mask: true
      })
    }

    const downloadTask = wx.downloadFile({
      url: `${API_BASE}${url}`,
      header: options.header || {},
      success: (res) => {
        if (options.showProgress !== false) {
          wx.hideLoading()
        }

        if (res.statusCode === 200) {
          resolve(res.tempFilePath)
        } else {
          reject(new Error(`下载失败 ${res.statusCode}`))
        }
      },
      fail: (error) => {
        if (options.showProgress !== false) {
          wx.hideLoading()
        }

        handleNetworkError(error, options)
        reject(error)
      }
    })

    // 监听下载进度
    if (options.onProgress) {
      downloadTask.onProgressUpdate(options.onProgress)
    }

    return downloadTask
  })
}

// 批量请求
const all = (requests) => {
  return Promise.all(requests.map(req => {
    if (typeof req === 'function') {
      return req()
    }
    return request(req)
  }))
}

// 请求重试
const retry = (requestFn, maxRetries = 3, delay = 1000) => {
  return new Promise((resolve, reject) => {
    let retries = 0

    const attemptRequest = () => {
      requestFn()
        .then(resolve)
        .catch(error => {
          retries++
          if (retries < maxRetries) {
            setTimeout(attemptRequest, delay * retries)
          } else {
            reject(error)
          }
        })
    }

    attemptRequest()
  })
}

module.exports = {
  request,
  get,
  post,
  put,
  del,
  upload,
  download,
  all,
  retry
}
