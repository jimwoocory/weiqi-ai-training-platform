// 统一YOLO客户端 - 支持多种部署模式
import { YOLOSimulator } from './yolo-simulator'
import { YOLOConfigManager } from '../config/yolo-config'
import { UltralyticsHubClient } from './ultralytics-hub-client'
import { requestAPI } from './request'

export interface YOLODetectionResponse {
  success: boolean
  detections: Array<{
    class: string
    confidence: number
    bbox: [number, number, number, number]
  }>
  processingTime: number
  modelInfo: {
    version: string
    inputSize: [number, number]
  }
  error?: string
}

export class UnifiedYOLOClient {
  private config = YOLOConfigManager.getConfig()

  /**
   * 检测围棋棋盘
   */
  async detectGoBoard(imagePath: string): Promise<YOLODetectionResponse> {
    try {
      console.log(`使用${this.config.mode}模式进行检测`)

      switch (this.config.mode) {
      case 'cloud':
        return await this.detectWithCloudAPI(imagePath)

      case 'local':
        return await this.detectWithLocalAPI(imagePath)

      case 'simulator':
        return await YOLOSimulator.simulateDetection(imagePath)

      default:
        throw new Error(`不支持的检测模式: ${this.config.mode}`)
      }
    } catch (error) {
      console.error('YOLO检测失败:', error)

      // 降级到模拟器模式
      if (this.config.mode !== 'simulator') {
        console.log('降级到模拟器模式')
        return await YOLOSimulator.simulateDetection(imagePath)
      }

      throw error
    }
  }

  /**
   * 云端API检测
   */
  private async detectWithCloudAPI(imagePath: string): Promise<YOLODetectionResponse> {
    const startTime = Date.now()

    try {
      // 检查是否使用 Ultralytics HUB
      if (this.isUltralyticsHubEndpoint()) {
        return await this.detectWithUltralyticsHub(imagePath)
      }

      // 使用通用云端API
      return await this.detectWithGenericCloudAPI(imagePath)

    } catch (error) {
      console.error('云端API调用失败:', error)
      throw new Error('云端识别服务暂时不可用')
    }
  }

  /**
   * 使用 Ultralytics HUB 检测
   */
  private async detectWithUltralyticsHub(imagePath: string): Promise<YOLODetectionResponse> {
    try {
      console.log('使用 Ultralytics HUB 进行检测')

      // 创建 Ultralytics HUB 客户端
      const hubClient = new UltralyticsHubClient({
        apiKey: this.config.apiKey,
        confidence: this.config.confidence,
        iouThreshold: this.config.iouThreshold
      })

      // 执行检测
      const hubResponse = await hubClient.detectGoBoard(imagePath)

      // 转换为统一格式
      return hubClient.convertToUnifiedFormat(hubResponse)

    } catch (error) {
      console.error('Ultralytics HUB 检测失败:', error)
      throw error
    }
  }

  /**
   * 使用通用云端API检测
   */
  private async detectWithGenericCloudAPI(imagePath: string): Promise<YOLODetectionResponse> {
    const startTime = Date.now()

    try {
      // 将图片转换为base64
      const base64Image = await this.imageToBase64(imagePath)

      // 调用云端API
      const response = await requestAPI.post<any>(
        `${this.config.apiEndpoint}/detect/go-board`,
        {
          image: base64Image,
          confidence: this.config.confidence,
          iou_threshold: this.config.iouThreshold
        },
        {
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.config.apiKey}`
          },
          timeout: this.config.timeout
        }
      )

      const processingTime = Date.now() - startTime

      return {
        success: true,
        detections: response.data.detections || [],
        processingTime,
        modelInfo: response.data.modelInfo || {
          version: 'cloud-yolov8',
          inputSize: [640, 640]
        }
      }
    } catch (error) {
      console.error('通用云端API调用失败:', error)
      throw error
    }
  }

  /**
   * 检查是否为 Ultralytics HUB 端点
   */
  private isUltralyticsHubEndpoint(): boolean {
    return this.config.apiEndpoint.includes('api.ultralytics.com')
  }

  /**
   * 本地API检测
   */
  private async detectWithLocalAPI(imagePath: string): Promise<YOLODetectionResponse> {
    const startTime = Date.now()

    try {
      // 微信小程序中上传文件的特殊处理
      const uploadResult = await this.uploadImageToLocalAPI(imagePath)

      const processingTime = Date.now() - startTime

      return {
        success: true,
        detections: uploadResult.detections || [],
        processingTime,
        modelInfo: uploadResult.modelInfo || {
          version: 'local-yolov8',
          inputSize: [640, 640]
        }
      }
    } catch (error) {
      console.error('本地API调用失败:', error)
      throw new Error('本地识别服务连接失败')
    }
  }

  /**
   * 上传图片到本地API
   */
  private async uploadImageToLocalAPI(imagePath: string): Promise<any> {
    return new Promise((resolve, reject) => {
      wx.uploadFile({
        url: `${this.config.apiEndpoint}/detect/go-board`,
        filePath: imagePath,
        name: 'image',
        formData: {
          confidence: this.config.confidence.toString(),
          iou_threshold: this.config.iouThreshold.toString()
        },
        success: (res) => {
          try {
            const data = JSON.parse(res.data)
            if (data.success) {
              resolve(data)
            } else {
              reject(new Error(data.error || '检测失败'))
            }
          } catch (error) {
            reject(new Error('响应解析失败'))
          }
        },
        fail: (error) => {
          reject(new Error(`上传失败: ${error.errMsg}`))
        }
      })
    })
  }

  /**
   * 图片转base64
   */
  private async imageToBase64(imagePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      wx.getFileSystemManager().readFile({
        filePath: imagePath,
        encoding: 'base64',
        success: (res) => {
          resolve(res.data as string)
        },
        fail: (error) => {
          reject(new Error(`读取文件失败: ${error.errMsg}`))
        }
      })
    })
  }

  /**
   * 批量检测
   */
  async batchDetect(imagePaths: string[]): Promise<YOLODetectionResponse[]> {
    const promises = imagePaths.map(path => this.detectGoBoard(path))
    return Promise.all(promises)
  }

  /**
   * 检查服务状态
   */
  async checkServiceStatus(): Promise<{
    available: boolean
    mode: string
    latency?: number
    error?: string
  }> {
    const startTime = Date.now()

    try {
      switch (this.config.mode) {
      case 'cloud':
        return await this.checkCloudServiceStatus(startTime)

      case 'local':
        return await this.checkLocalServiceStatus(startTime)

      case 'simulator':
        return {
          available: true,
          mode: 'simulator',
          latency: 0
        }

      default:
        return {
          available: false,
          mode: this.config.mode,
          error: '未知的服务模式'
        }
      }
    } catch (error) {
      return {
        available: false,
        mode: this.config.mode,
        error: error.message
      }
    }
  }

  /**
   * 检查云端服务状态
   */
  private async checkCloudServiceStatus(startTime: number): Promise<any> {
    try {
      // 如果是 Ultralytics HUB，使用专用检查方法
      if (this.isUltralyticsHubEndpoint()) {
        const hubClient = new UltralyticsHubClient({
          apiKey: this.config.apiKey
        })

        const healthCheck = await hubClient.checkHealth()

        return {
          available: healthCheck.available,
          mode: 'cloud-ultralytics',
          latency: healthCheck.latency,
          error: healthCheck.error
        }
      }

      // 通用云端服务检查
      const response = await requestAPI.get(
        `${this.config.apiEndpoint}/health`,
        undefined,
        {
          header: {
            'Authorization': `Bearer ${this.config.apiKey}`
          },
          timeout: 5000
        }
      )

      const latency = Date.now() - startTime

      return {
        available: true,
        mode: 'cloud',
        latency,
        version: response.data?.version
      }
    } catch (error) {
      throw new Error('云端服务不可用')
    }
  }

  /**
   * 检查本地服务状态
   */
  private async checkLocalServiceStatus(startTime: number): Promise<any> {
    try {
      const response = await requestAPI.get(
        `${this.config.apiEndpoint}/health`,
        undefined,
        { timeout: 3000 }
      )

      const latency = Date.now() - startTime

      return {
        available: true,
        mode: 'local',
        latency,
        version: response.data?.version
      }
    } catch (error) {
      throw new Error('本地服务不可用')
    }
  }

  /**
   * 更新配置
   */
  updateConfig(newConfig: any): void {
    YOLOConfigManager.updateConfig(newConfig)
    this.config = YOLOConfigManager.getConfig()
  }

  /**
   * 获取当前配置
   */
  getCurrentConfig(): any {
    return { ...this.config }
  }

  /**
   * 切换检测模式
   */
  async switchMode(mode: 'cloud' | 'local' | 'simulator'): Promise<boolean> {
    try {
      YOLOConfigManager.switchMode(mode)
      this.config = YOLOConfigManager.getConfig()

      // 测试新模式是否可用
      const status = await this.checkServiceStatus()

      if (!status.available && mode !== 'simulator') {
        // 如果新模式不可用，回退到模拟器模式
        YOLOConfigManager.switchMode('simulator')
        this.config = YOLOConfigManager.getConfig()
        return false
      }

      return true
    } catch (error) {
      console.error('切换模式失败:', error)
      return false
    }
  }

  /**
   * 获取 Ultralytics HUB 配额信息
   */
  async getUltralyticsQuota(): Promise<any> {
    if (!this.isUltralyticsHubEndpoint()) {
      return null
    }

    try {
      const hubClient = new UltralyticsHubClient({
        apiKey: this.config.apiKey
      })

      return await hubClient.getQuotaInfo()
    } catch (error) {
      console.error('获取 Ultralytics 配额失败:', error)
      return null
    }
  }

  /**
   * 获取模型信息
   */
  async getModelInfo(): Promise<any> {
    if (this.config.mode !== 'cloud') {
      return null
    }

    try {
      if (this.isUltralyticsHubEndpoint()) {
        const hubClient = new UltralyticsHubClient({
          apiKey: this.config.apiKey
        })

        return await hubClient.getModelInfo()
      }

      // 通用模型信息获取
      const response = await requestAPI.get(
        `${this.config.apiEndpoint}/model/info`,
        undefined,
        {
          header: {
            'Authorization': `Bearer ${this.config.apiKey}`
          },
          timeout: 5000
        }
      )

      return response.data
    } catch (error) {
      console.error('获取模型信息失败:', error)
      return null
    }
  }

  /**
   * 获取性能统计
   */
  getPerformanceStats(): {
    mode: string
    avgProcessingTime: number
    successRate: number
    totalRequests: number
    } {
    // 这里可以实现性能统计逻辑
    // 暂时返回模拟数据
    return {
      mode: this.config.mode,
      avgProcessingTime: this.config.mode === 'simulator' ? 100 : 500,
      successRate: this.config.mode === 'simulator' ? 1.0 : 0.95,
      totalRequests: 0
    }
  }
}
