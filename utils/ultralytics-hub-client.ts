// Ultralytics HUB 云服务客户端
import {
  ULTRALYTICS_HUB_CONFIG,
  ULTRALYTICS_ENDPOINTS,
  GO_DETECTION_CLASSES,
  ULTRALYTICS_ERROR_CODES,
  UltralyticsHubConfig
} from '../config/ultralytics-hub-config'

export interface UltralyticsDetection {
  class: number
  name: string
  confidence: number
  box: {
    x1: number
    y1: number
    x2: number
    y2: number
  }
}

export interface UltralyticsResponse {
  success: boolean
  predictions?: UltralyticsDetection[]
  image?: {
    width: number
    height: number
  }
  model?: {
    name: string
    version: string
  }
  inference_time?: number
  error?: string
  error_code?: string
}

export class UltralyticsHubClient {
  private config: UltralyticsHubConfig

  constructor(config?: Partial<UltralyticsHubConfig>) {
    this.config = {
      ...ULTRALYTICS_HUB_CONFIG,
      ...config
    }
  }

  /**
   * 使用 Ultralytics HUB 进行围棋检测
   */
  async detectGoBoard(imagePath: string): Promise<UltralyticsResponse> {
    try {
      console.log('开始 Ultralytics HUB 检测...')

      // 验证配置
      if (!this.config.apiKey || this.config.apiKey === 'your-ultralytics-hub-api-key') {
        throw new Error('请配置有效的 Ultralytics HUB API Key')
      }

      if (!this.config.modelId || this.config.modelId === 'your-model-id') {
        throw new Error('请配置有效的模型ID')
      }

      // 准备图像数据
      const imageData = await this.prepareImageData(imagePath)

      // 调用 Ultralytics HUB API
      const response = await this.callPredictAPI(imageData)

      // 处理响应
      return this.processResponse(response)

    } catch (error) {
      console.error('Ultralytics HUB 检测失败:', error)
      return {
        success: false,
        error: error.message,
        error_code: this.getErrorCode(error)
      }
    }
  }

  /**
   * 准备图像数据
   */
  private async prepareImageData(imagePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      // 首先获取图像信息
      wx.getImageInfo({
        src: imagePath,
        success: (imageInfo) => {
          // 检查图像尺寸
          const maxSize = 4096 // Ultralytics HUB 最大支持 4096x4096
          if (imageInfo.width > maxSize || imageInfo.height > maxSize) {
            reject(new Error(`图像尺寸过大: ${imageInfo.width}x${imageInfo.height}, 最大支持: ${maxSize}x${maxSize}`))
            return
          }

          // 读取文件为 base64
          wx.getFileSystemManager().readFile({
            filePath: imagePath,
            encoding: 'base64',
            success: (res) => {
              resolve(res.data as string)
            },
            fail: (error) => {
              reject(new Error(`读取图像失败: ${error.errMsg}`))
            }
          })
        },
        fail: (error) => {
          reject(new Error(`获取图像信息失败: ${error.errMsg}`))
        }
      })
    })
  }

  /**
   * 调用 Ultralytics HUB 预测 API
   */
  private async callPredictAPI(base64Image: string): Promise<any> {
    const url = `${this.config.baseURL}${ULTRALYTICS_ENDPOINTS.predict(this.config.modelId)}`

    return new Promise((resolve, reject) => {
      wx.request({
        url,
        method: 'POST',
        header: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.config.apiKey}`,
          'User-Agent': 'WeChat-MiniProgram-Go-Detection/1.0'
        },
        data: {
          image: base64Image,
          size: this.config.imageSize,
          conf: this.config.confidence,
          iou: this.config.iouThreshold,
          agnostic_nms: false,
          augment: false,
          visualize: false,
          max_det: 1000
        },
        timeout: this.config.timeout,
        success: (res) => {
          if (res.statusCode === 200) {
            resolve(res.data)
          } else {
            reject(new Error(`API调用失败: HTTP ${res.statusCode}`))
          }
        },
        fail: (error) => {
          reject(new Error(`网络请求失败: ${error.errMsg}`))
        }
      })
    })
  }

  /**
   * 处理 API 响应
   */
  private processResponse(apiResponse: any): UltralyticsResponse {
    try {
      // Ultralytics HUB 响应格式处理
      if (!apiResponse || typeof apiResponse !== 'object') {
        throw new Error('无效的API响应格式')
      }

      // 检查是否有错误
      if (apiResponse.error) {
        return {
          success: false,
          error: apiResponse.error,
          error_code: apiResponse.error_code || 'UNKNOWN_ERROR'
        }
      }

      // 解析检测结果
      const predictions: UltralyticsDetection[] = []

      if (apiResponse.predictions && Array.isArray(apiResponse.predictions)) {
        apiResponse.predictions.forEach((pred: any) => {
          if (pred.box && typeof pred.class === 'number' && typeof pred.confidence === 'number') {
            predictions.push({
              class: pred.class,
              name: GO_DETECTION_CLASSES[pred.class] || `class_${pred.class}`,
              confidence: pred.confidence,
              box: {
                x1: pred.box.x1,
                y1: pred.box.y1,
                x2: pred.box.x2,
                y2: pred.box.y2
              }
            })
          }
        })
      }

      return {
        success: true,
        predictions,
        image: apiResponse.image,
        model: apiResponse.model,
        inference_time: apiResponse.inference_time || 0
      }

    } catch (error) {
      return {
        success: false,
        error: `响应处理失败: ${error.message}`,
        error_code: 'RESPONSE_PARSE_ERROR'
      }
    }
  }

  /**
   * 获取模型信息
   */
  async getModelInfo(): Promise<{
    success: boolean
    model?: any
    error?: string
  }> {
    try {
      const url = `${this.config.baseURL}${ULTRALYTICS_ENDPOINTS.modelInfo(this.config.modelId)}`

      return new Promise((resolve) => {
        wx.request({
          url,
          method: 'GET',
          header: {
            'Authorization': `Bearer ${this.config.apiKey}`
          },
          success: (res) => {
            if (res.statusCode === 200) {
              resolve({
                success: true,
                model: res.data
              })
            } else {
              resolve({
                success: false,
                error: `获取模型信息失败: HTTP ${res.statusCode}`
              })
            }
          },
          fail: (error) => {
            resolve({
              success: false,
              error: `网络请求失败: ${error.errMsg}`
            })
          }
        })
      })
    } catch (error) {
      return {
        success: false,
        error: error.message
      }
    }
  }

  /**
   * 检查服务状态
   */
  async checkHealth(): Promise<{
    available: boolean
    latency?: number
    error?: string
  }> {
    const startTime = Date.now()

    try {
      const url = `${this.config.baseURL}${ULTRALYTICS_ENDPOINTS.health}`

      return new Promise((resolve) => {
        wx.request({
          url,
          method: 'GET',
          header: {
            'Authorization': `Bearer ${this.config.apiKey}`
          },
          timeout: 5000,
          success: (res) => {
            const latency = Date.now() - startTime

            if (res.statusCode === 200) {
              resolve({
                available: true,
                latency
              })
            } else {
              resolve({
                available: false,
                error: `服务不可用: HTTP ${res.statusCode}`
              })
            }
          },
          fail: (error) => {
            resolve({
              available: false,
              error: `连接失败: ${error.errMsg}`
            })
          }
        })
      })
    } catch (error) {
      return {
        available: false,
        error: error.message
      }
    }
  }

  /**
   * 获取用户配额信息
   */
  async getQuotaInfo(): Promise<{
    success: boolean
    quota?: {
      used: number
      limit: number
      remaining: number
    }
    error?: string
  }> {
    try {
      const url = `${this.config.baseURL}${ULTRALYTICS_ENDPOINTS.user}`

      return new Promise((resolve) => {
        wx.request({
          url,
          method: 'GET',
          header: {
            'Authorization': `Bearer ${this.config.apiKey}`
          },
          success: (res) => {
            if (res.statusCode === 200 && res.data) {
              const userData = res.data
              resolve({
                success: true,
                quota: {
                  used: (userData as any).quota_used || 0,
                  limit: (userData as any).quota_limit || 1000,
                  remaining: ((userData as any).quota_limit || 1000) - ((userData as any).quota_used || 0)
                }
              })
            } else {
              resolve({
                success: false,
                error: `获取配额信息失败: HTTP ${res.statusCode}`
              })
            }
          },
          fail: (error) => {
            resolve({
              success: false,
              error: `网络请求失败: ${error.errMsg}`
            })
          }
        })
      })
    } catch (error) {
      return {
        success: false,
        error: error.message
      }
    }
  }

  /**
   * 转换为统一格式
   */
  convertToUnifiedFormat(response: UltralyticsResponse): any {
    if (!response.success || !response.predictions) {
      return {
        success: false,
        detections: [],
        processingTime: 0,
        modelInfo: {
          version: 'ultralytics-hub',
          inputSize: [this.config.imageSize, this.config.imageSize]
        },
        error: response.error
      }
    }

    const detections = response.predictions.map(pred => ({
      class: pred.name,
      confidence: pred.confidence,
      bbox: [pred.box.x1, pred.box.y1, pred.box.x2, pred.box.y2]
    }))

    return {
      success: true,
      detections,
      processingTime: response.inference_time || 0,
      modelInfo: {
        version: response.model?.name || 'ultralytics-hub',
        inputSize: [this.config.imageSize, this.config.imageSize]
      }
    }
  }

  /**
   * 获取错误码
   */
  private getErrorCode(error: any): string {
    const message = error.message?.toLowerCase() || ''

    if (message.includes('api key') || message.includes('unauthorized')) {
      return ULTRALYTICS_ERROR_CODES.INVALID_API_KEY
    }

    if (message.includes('model') && message.includes('not found')) {
      return ULTRALYTICS_ERROR_CODES.MODEL_NOT_FOUND
    }

    if (message.includes('quota') || message.includes('limit')) {
      return ULTRALYTICS_ERROR_CODES.QUOTA_EXCEEDED
    }

    if (message.includes('image') && message.includes('large')) {
      return ULTRALYTICS_ERROR_CODES.IMAGE_TOO_LARGE
    }

    if (message.includes('format') || message.includes('invalid')) {
      return ULTRALYTICS_ERROR_CODES.INVALID_FORMAT
    }

    if (message.includes('rate') || message.includes('too many')) {
      return ULTRALYTICS_ERROR_CODES.RATE_LIMITED
    }

    return 'UNKNOWN_ERROR'
  }

  /**
   * 更新配置
   */
  updateConfig(newConfig: Partial<UltralyticsHubConfig>): void {
    this.config = {
      ...this.config,
      ...newConfig
    }
  }

  /**
   * 获取当前配置
   */
  getConfig(): UltralyticsHubConfig {
    return { ...this.config }
  }
}
