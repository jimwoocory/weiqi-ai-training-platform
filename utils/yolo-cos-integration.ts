// YOLO 检测与 COS 存储集成
import { UnifiedYOLOClient, YOLODetectionResponse } from './unified-yolo-client'
import { COSUploader, COSUploadResult } from './cos-uploader'

export interface YOLOCOSResult {
  // 上传结果
  uploadResult: COSUploadResult

  // 检测结果
  detectionResult: YOLODetectionResponse

  // 处理信息
  processingInfo: {
    uploadTime: number      // 上传耗时 (ms)
    detectionTime: number   // 检测耗时 (ms)
    totalTime: number       // 总耗时 (ms)
    originalSize: number    // 原始文件大小
    compressedSize: number  // 压缩后大小
  }

  // 生成的 URL
  urls: {
    original: string        // 原图 URL
    thumbnail: string       // 缩略图 URL
    watermark: string       // 水印图 URL
  }
}

export class YOLOCOSIntegration {
  private yoloClient: UnifiedYOLOClient

  constructor() {
    this.yoloClient = new UnifiedYOLOClient()
  }

  /**
   * 完整的图片处理流程：上传 + 检测
   */
  async processImage(imagePath: string): Promise<YOLOCOSResult> {
    const startTime = Date.now()

    try {
      console.log('开始图片处理流程:', imagePath)

      // 1. 获取原始图片信息
      const originalInfo = await this.getImageInfo(imagePath)

      // 2. 上传到 COS
      const uploadStartTime = Date.now()
      const uploadResult = await COSUploader.uploadImage(imagePath, {
        quality: 85,
        maxWidth: 1920,
        maxHeight: 1920,
        format: 'jpg'
      })
      const uploadTime = Date.now() - uploadStartTime

      if (!uploadResult.success) {
        throw new Error(`图片上传失败: ${uploadResult.error}`)
      }

      // 3. 使用 COS URL 进行 YOLO 检测
      const detectionStartTime = Date.now()
      const detectionResult = await this.yoloClient.detectGoBoard(uploadResult.url!)
      const detectionTime = Date.now() - detectionStartTime

      // 4. 生成不同尺寸的 URL
      const urls = {
        original: uploadResult.url!,
        thumbnail: COSUploader.generateThumbnailUrl(uploadResult.url!, 300, 300),
        watermark: COSUploader.generateWatermarkUrl(uploadResult.url!)
      }

      // 5. 组装结果
      const totalTime = Date.now() - startTime

      const result: YOLOCOSResult = {
        uploadResult,
        detectionResult,
        processingInfo: {
          uploadTime,
          detectionTime,
          totalTime,
          originalSize: originalInfo.size,
          compressedSize: uploadResult.size || 0
        },
        urls
      }

      console.log('图片处理完成:', {
        upload: `${uploadTime}ms`,
        detection: `${detectionTime}ms`,
        total: `${totalTime}ms`
      })

      return result

    } catch (error) {
      console.error('图片处理失败:', error)
      throw error
    }
  }

  /**
   * 批量处理图片
   */
  async processBatchImages(imagePaths: string[]): Promise<YOLOCOSResult[]> {
    const results: YOLOCOSResult[] = []

    for (const imagePath of imagePaths) {
      try {
        const result = await this.processImage(imagePath)
        results.push(result)
      } catch (error) {
        console.error(`处理图片失败 ${imagePath}:`, error)
        // 继续处理下一张图片
      }
    }

    return results
  }

  /**
   * 仅上传图片（不进行检测）
   */
  async uploadOnly(imagePath: string): Promise<COSUploadResult> {
    return COSUploader.uploadImage(imagePath, {
      quality: 90,
      maxWidth: 2048,
      maxHeight: 2048,
      format: 'jpg'
    })
  }

  /**
   * 仅检测图片（使用已有 URL）
   */
  async detectOnly(imageUrl: string): Promise<YOLODetectionResponse> {
    return this.yoloClient.detectGoBoard(imageUrl)
  }

  /**
   * 保存检测结果到本地存储
   */
  async saveResult(result: YOLOCOSResult, customKey?: string): Promise<string> {
    try {
      const key = customKey || `yolo_cos_result_${Date.now()}`

      const saveData = {
        ...result,
        timestamp: Date.now(),
        version: '1.0'
      }

      wx.setStorageSync(key, saveData)

      // 同时保存到历史记录
      this.addToHistory(result)

      return key
    } catch (error) {
      console.error('保存结果失败:', error)
      throw error
    }
  }

  /**
   * 从本地存储加载结果
   */
  loadResult(key: string): YOLOCOSResult | null {
    try {
      return wx.getStorageSync(key) || null
    } catch (error) {
      console.error('加载结果失败:', error)
      return null
    }
  }

  /**
   * 获取处理历史
   */
  getHistory(): YOLOCOSResult[] {
    try {
      return wx.getStorageSync('yolo_cos_history') || []
    } catch (error) {
      return []
    }
  }

  /**
   * 添加到历史记录
   */
  private addToHistory(result: YOLOCOSResult): void {
    try {
      const history = this.getHistory()

      // 添加时间戳
      const historyItem = {
        ...result,
        timestamp: Date.now()
      }

      history.unshift(historyItem)

      // 只保留最近50条记录
      if (history.length > 50) {
        history.splice(50)
      }

      wx.setStorageSync('yolo_cos_history', history)
    } catch (error) {
      console.error('添加历史记录失败:', error)
    }
  }

  /**
   * 清空历史记录
   */
  clearHistory(): void {
    try {
      wx.removeStorageSync('yolo_cos_history')
    } catch (error) {
      console.error('清空历史失败:', error)
    }
  }

  /**
   * 删除 COS 图片和本地记录
   */
  async deleteResult(result: YOLOCOSResult): Promise<boolean> {
    try {
      // 删除 COS 图片
      if (result.uploadResult.key) {
        await COSUploader.deleteImage(result.uploadResult.key)
      }

      // 从历史记录中移除
      const history = this.getHistory()
      const filteredHistory = history.filter(item =>
        item.uploadResult.url !== result.uploadResult.url
      )

      wx.setStorageSync('yolo_cos_history', filteredHistory)

      return true
    } catch (error) {
      console.error('删除结果失败:', error)
      return false
    }
  }

  /**
   * 获取图片信息
   */
  private async getImageInfo(imagePath: string): Promise<{
    width: number
    height: number
    size: number
  }> {
    return new Promise((resolve) => {
      wx.getImageInfo({
        src: imagePath,
        success: (res) => {
          resolve({
            width: res.width,
            height: res.height,
            size: 0 // 微信小程序无法直接获取文件大小
          })
        },
        fail: () => {
          resolve({ width: 0, height: 0, size: 0 })
        }
      })
    })
  }

  /**
   * 生成分享数据
   */
  generateShareData(result: YOLOCOSResult): {
    title: string
    imageUrl: string
    path: string
  } {
    const detectionCount = result.detectionResult.success
      ? result.detectionResult.detections.length
      : 0

    return {
      title: `AI检测到${detectionCount}个围棋对象`,
      imageUrl: result.urls.thumbnail,
      path: `/pages/yolo-result/index?url=${encodeURIComponent(result.urls.original)}`
    }
  }

  /**
   * 获取统计信息
   */
  getStatistics(): {
    totalProcessed: number
    successRate: number
    avgProcessingTime: number
    avgDetectionCount: number
    totalStorageUsed: number
    } {
    const history = this.getHistory()

    if (history.length === 0) {
      return {
        totalProcessed: 0,
        successRate: 0,
        avgProcessingTime: 0,
        avgDetectionCount: 0,
        totalStorageUsed: 0
      }
    }

    const successCount = history.filter(item =>
      item.detectionResult.success
    ).length

    const totalProcessingTime = history.reduce((sum, item) =>
      sum + item.processingInfo.totalTime, 0
    )

    const totalDetections = history.reduce((sum, item) =>
      sum + (item.detectionResult.success ? item.detectionResult.detections.length : 0), 0
    )

    const totalStorage = history.reduce((sum, item) =>
      sum + (item.uploadResult.size || 0), 0
    )

    return {
      totalProcessed: history.length,
      successRate: successCount / history.length,
      avgProcessingTime: totalProcessingTime / history.length,
      avgDetectionCount: totalDetections / successCount || 0,
      totalStorageUsed: totalStorage
    }
  }
}
