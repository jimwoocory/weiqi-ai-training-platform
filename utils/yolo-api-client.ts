// Light-YOLOv8 API客户端 - 微信小程序适配版
import { requestAPI } from './request'

export interface YOLOAPIConfig {
  baseURL: string
  apiKey: string
  modelVersion: 'light-yolov8n' | 'light-yolov8s' | 'light-yolov8m'
  timeout: number
}

export interface YOLODetectionRequest {
  image: string // base64编码的图片
  confidence: number
  iouThreshold: number
  imageSize: number
}

export interface YOLODetectionResponse {
  success: boolean
  detections: Array<{
    class: string
    confidence: number
    bbox: [number, number, number, number] // [x1, y1, x2, y2]
  }>
  processingTime: number
  modelInfo: {
    version: string
    inputSize: [number, number]
  }
}

export class YOLOAPIClient {
  private config: YOLOAPIConfig

  constructor(config: Partial<YOLOAPIConfig> = {}) {
    this.config = {
      baseURL: 'https://your-yolo-api.com/api',
      apiKey: 'your-api-key',
      modelVersion: 'light-yolov8n',
      timeout: 30000,
      ...config
    }
  }

  /**
   * 检测围棋棋盘
   */
  async detectGoBoard(imagePath: string): Promise<YOLODetectionResponse> {
    try {
      // 1. 将图片转换为base64
      const base64Image = await this.imageToBase64(imagePath)

      // 2. 构建请求数据
      const requestData: YOLODetectionRequest = {
        image: base64Image,
        confidence: 0.25,
        iouThreshold: 0.45,
        imageSize: 640
      }

      // 3. 调用API
      const response = await requestAPI.post<YOLODetectionResponse>(
        `${this.config.baseURL}/detect/go-board`,
        requestData,
        {
          header: {
            'Authorization': `Bearer ${this.config.apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: this.config.timeout
        }
      )

      return response.data
    } catch (error) {
      console.error('YOLO API调用失败:', error)
      throw new Error('围棋识别服务暂时不可用，请稍后重试')
    }
  }

  /**
   * 批量检测
   */
  async batchDetect(imagePaths: string[]): Promise<YOLODetectionResponse[]> {
    const promises = imagePaths.map(path => this.detectGoBoard(path))
    return Promise.all(promises)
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
        fail: reject
      })
    })
  }

  /**
   * 检查API状态
   */
  async checkAPIStatus(): Promise<{
    online: boolean
    version: string
    supportedModels: string[]
  }> {
    try {
      const response = await requestAPI.get(
        `${this.config.baseURL}/status`,
        undefined,
        {
          header: {
            'Authorization': `Bearer ${this.config.apiKey}`
          }
        }
      )

      return response.data
    } catch (error) {
      return {
        online: false,
        version: 'unknown',
        supportedModels: []
      }
    }
  }

  /**
   * 更新配置
   */
  updateConfig(newConfig: Partial<YOLOAPIConfig>) {
    this.config = { ...this.config, ...newConfig }
  }

  /**
   * 获取当前配置
   */
  getConfig(): YOLOAPIConfig {
    return { ...this.config }
  }
}
