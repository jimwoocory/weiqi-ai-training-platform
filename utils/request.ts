import { RequestOptions, ApiResponse } from '../types/index'

// API 基础配置
const API_BASE = 'https://api.weiqi-ai.com/v1'
const TIMEOUT = 10000

// 请求拦截器
interface RequestInterceptor {
  request?: (options: RequestOptions) => RequestOptions
  response?: <T>(response: ApiResponse<T>) => ApiResponse<T>
  error?: (error: any) => void
}

class RequestManager {
  private baseURL: string
  private timeout: number
  private interceptors: RequestInterceptor

  constructor(baseURL: string = API_BASE, timeout: number = TIMEOUT) {
    this.baseURL = baseURL
    this.timeout = timeout
    this.interceptors = {}
  }

  // 设置拦截器
  setInterceptors(interceptors: RequestInterceptor) {
    this.interceptors = { ...this.interceptors, ...interceptors }
  }

  // 获取完整URL
  private getFullURL(url: string): string {
    if (url.startsWith('http')) {
      return url
    }
    return `${this.baseURL}${url.startsWith('/') ? url : '/' + url}`
  }

  // 获取请求头
  private getHeaders(customHeaders?: Record<string, string>): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...customHeaders
    }

    // 添加认证token
    try {
      const token = wx.getStorageSync('token')
      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }
    } catch (error) {
      console.warn('获取token失败:', error)
    }

    return headers
  }

  // 核心请求方法
  async request<T = any>(options: RequestOptions): Promise<ApiResponse<T>> {
    // 应用请求拦截器
    if (this.interceptors.request) {
      options = this.interceptors.request(options)
    }

    const requestOptions: WechatMiniprogram.RequestOption = {
      url: this.getFullURL(options.url),
      method: options.method || 'GET',
      data: options.data,
      header: this.getHeaders(options.header),
      timeout: options.timeout || this.timeout
    }

    return new Promise((resolve, reject) => {
      wx.request({
        ...requestOptions,
        success: (res) => {
          try {
            const response = res.data as ApiResponse<T>

            // 应用响应拦截器
            const finalResponse = this.interceptors.response
              ? this.interceptors.response(response)
              : response

            // 检查业务状态码
            if (finalResponse.code === 200) {
              resolve(finalResponse)
            } else {
              this.handleBusinessError(finalResponse)
              reject(new Error(finalResponse.message || '请求失败'))
            }
          } catch (error) {
            this.handleError(error)
            reject(error)
          }
        },
        fail: (error) => {
          this.handleNetworkError(error)
          reject(error)
        }
      })
    })
  }

  // 处理业务错误
  private handleBusinessError<T>(response: ApiResponse<T>) {
    const { code, message } = response

    switch (code) {
    case 401:
      // 未授权，清除token并跳转登录
      wx.removeStorageSync('token')
      wx.removeStorageSync('userInfo')
      wx.showModal({
        title: '登录过期',
        content: '请重新登录',
        showCancel: false,
        success: () => {
          wx.reLaunch({
            url: '/pages/login/index'
          })
        }
      })
      break
    case 403:
      wx.showToast({
        title: '权限不足',
        icon: 'error'
      })
      break
    case 404:
      wx.showToast({
        title: '资源不存在',
        icon: 'error'
      })
      break
    case 500:
      wx.showToast({
        title: '服务器错误',
        icon: 'error'
      })
      break
    default:
      wx.showToast({
        title: message || '请求失败',
        icon: 'error'
      })
    }

    // 应用错误拦截器
    if (this.interceptors.error) {
      this.interceptors.error(response)
    }
  }

  // 处理网络错误
  private handleNetworkError(error: any) {
    console.error('网络请求失败:', error)

    let message = '网络连接失败'

    if (error.errMsg) {
      if (error.errMsg.includes('timeout')) {
        message = '请求超时，请检查网络连接'
      } else if (error.errMsg.includes('fail')) {
        message = '网络连接失败，请检查网络设置'
      }
    }

    wx.showToast({
      title: message,
      icon: 'error'
    })

    // 应用错误拦截器
    if (this.interceptors.error) {
      this.interceptors.error(error)
    }
  }

  // 处理通用错误
  private handleError(error: any) {
    console.error('请求处理失败:', error)

    wx.showToast({
      title: '请求处理失败',
      icon: 'error'
    })

    // 应用错误拦截器
    if (this.interceptors.error) {
      this.interceptors.error(error)
    }
  }

  // GET 请求
  async get<T = any>(url: string, params?: any, options?: Partial<RequestOptions>): Promise<ApiResponse<T>> {
    const queryString = params ? this.buildQueryString(params) : ''
    const fullUrl = queryString ? `${url}?${queryString}` : url

    return this.request<T>({
      url: fullUrl,
      method: 'GET',
      ...options
    })
  }

  // POST 请求
  async post<T = any>(url: string, data?: any, options?: Partial<RequestOptions>): Promise<ApiResponse<T>> {
    return this.request<T>({
      url,
      method: 'POST',
      data,
      ...options
    })
  }

  // PUT 请求
  async put<T = any>(url: string, data?: any, options?: Partial<RequestOptions>): Promise<ApiResponse<T>> {
    return this.request<T>({
      url,
      method: 'PUT',
      data,
      ...options
    })
  }

  // DELETE 请求
  async delete<T = any>(url: string, options?: Partial<RequestOptions>): Promise<ApiResponse<T>> {
    return this.request<T>({
      url,
      method: 'DELETE',
      ...options
    })
  }

  // 构建查询字符串
  private buildQueryString(params: Record<string, any>): string {
    return Object.keys(params)
      .filter(key => params[key] !== undefined && params[key] !== null)
      .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
      .join('&')
  }

  // 文件上传
  async upload<T = any>(
    url: string,
    filePath: string,
    name: string = 'file',
    formData?: Record<string, any>
  ): Promise<ApiResponse<T>> {
    return new Promise((resolve, reject) => {
      wx.uploadFile({
        url: this.getFullURL(url),
        filePath,
        name,
        formData,
        header: this.getHeaders(),
        success: (res) => {
          try {
            const response = JSON.parse(res.data) as ApiResponse<T>
            if (response.code === 200) {
              resolve(response)
            } else {
              this.handleBusinessError(response)
              reject(new Error(response.message || '上传失败'))
            }
          } catch (error) {
            this.handleError(error)
            reject(error)
          }
        },
        fail: (error) => {
          this.handleNetworkError(error)
          reject(error)
        }
      })
    })
  }

  // 文件下载
  async download(url: string, savePath?: string): Promise<string> {
    return new Promise((resolve, reject) => {
      wx.downloadFile({
        url: this.getFullURL(url),
        header: this.getHeaders(),
        filePath: savePath,
        success: (res) => {
          if (res.statusCode === 200) {
            resolve(res.tempFilePath)
          } else {
            reject(new Error('下载失败'))
          }
        },
        fail: reject
      })
    })
  }
}

// 创建默认实例
const request = new RequestManager()

// 设置默认拦截器
request.setInterceptors({
  request: (options) => {
    console.log('发起请求:', options.url)
    return options
  },
  response: (response) => {
    console.log('收到响应:', response)
    return response
  },
  error: (error) => {
    console.error('请求错误:', error)
  }
})

export default request
export { RequestManager, request as requestAPI }
export type { RequestOptions, ApiResponse }
