// 增强版图像处理器 - 集成Light-YOLOv8
// 类型定义直接在文件中声明
interface Stone {
  x: number;
  y: number;
  color: 'black' | 'white';
  confidence?: number;
}

interface BoardPosition {
  x: number;
  y: number;
  isEmpty: boolean;
  stone?: Stone;
  state: 'empty' | 'black' | 'white';
}

interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
import { YOLOGoDetector, YOLODetection, BoardCalibration } from './yolo-detector'

export interface ProcessingResult {
  boardPositions: BoardPosition[]
  detections: YOLODetection[]
  calibration: BoardCalibration
  quality: {
    isValid: boolean
    confidence: number
    issues: string[]
  }
  stats: {
    blackStones: number
    whiteStones: number
    totalStones: number
    processingTime: number
  }
}

export class EnhancedImageProcessor {
  /**
   * 使用Light-YOLOv8处理围棋图像
   */
  static async processGoImage(imagePath: string): Promise<ProcessingResult> {
    const startTime = Date.now()

    try {
      // 1. 预处理图像
      const preprocessedImage = await this.preprocessImage(imagePath)

      // 2. 使用YOLO检测
      const yoloResult = await YOLOGoDetector.detectGoBoard(preprocessedImage)

      // 3. 验证检测质量
      const quality = YOLOGoDetector.validateDetectionQuality(yoloResult.detections)

      // 4. 获取统计信息
      const stats = YOLOGoDetector.getDetectionStats(yoloResult.detections)

      const processingTime = Date.now() - startTime

      return {
        boardPositions: yoloResult.boardPositions,
        detections: yoloResult.detections,
        calibration: yoloResult.calibration,
        quality,
        stats: {
          ...stats,
          totalStones: stats.blackStones + stats.whiteStones,
          processingTime
        }
      }
    } catch (error) {
      console.error('图像处理失败:', error)
      throw new Error('图像识别失败，请确保图片清晰且包含完整的围棋棋盘')
    }
  }

  /**
   * 图像预处理
   */
  private static async preprocessImage(imagePath: string): Promise<string> {
    try {
      // 1. 获取图像信息
      const imageInfo = await this.getImageInfo(imagePath)

      // 2. 检查图像质量
      await this.validateImageQuality(imageInfo)

      // 3. 自动旋转和裁剪
      const rotatedImage = await this.autoRotateImage(imagePath, imageInfo)

      // 4. 调整亮度和对比度
      const enhancedImage = await this.enhanceImage(rotatedImage)

      // 5. 标准化尺寸
      const standardizedImage = await this.standardizeImageSize(enhancedImage)

      return standardizedImage
    } catch (error) {
      console.error('图像预处理失败:', error)
      return imagePath // 降级到原图
    }
  }

  /**
   * 获取图像信息
   */
  private static async getImageInfo(imagePath: string): Promise<WechatMiniprogram.GetImageInfoSuccessCallbackResult> {
    return new Promise((resolve, reject) => {
      wx.getImageInfo({
        src: imagePath,
        success: resolve,
        fail: reject
      })
    })
  }

  /**
   * 验证图像质量
   */
  private static async validateImageQuality(imageInfo: WechatMiniprogram.GetImageInfoSuccessCallbackResult): Promise<void> {
    const { width, height } = imageInfo

    // 检查分辨率
    if (width < 640 || height < 640) {
      throw new Error('图像分辨率过低，建议使用至少640x640像素的图片')
    }

    // 检查宽高比
    const aspectRatio = width / height
    if (aspectRatio < 0.5 || aspectRatio > 2.0) {
      throw new Error('图像宽高比异常，请确保拍摄完整的棋盘')
    }

    // 检查文件大小（通过路径判断是否为有效图片）
    if (!imageInfo.path || imageInfo.path.length === 0) {
      throw new Error('无效的图像文件')
    }
  }

  /**
   * 自动旋转图像
   */
  private static async autoRotateImage(
    imagePath: string,
    imageInfo: WechatMiniprogram.GetImageInfoSuccessCallbackResult
  ): Promise<string> {
    // 根据EXIF信息自动旋转
    const { orientation } = imageInfo

    if (orientation && orientation !== 'up') {
      // 这里应该调用图像旋转API
      // 微信小程序中可以使用canvas进行图像旋转
      return await this.rotateImageWithCanvas(imagePath, orientation)
    }

    return imagePath
  }

  /**
   * 使用Canvas旋转图像
   */
  private static async rotateImageWithCanvas(imagePath: string, orientation: string): Promise<string> {
    return new Promise((resolve, reject) => {
      // 创建canvas上下文
      const ctx = wx.createCanvasContext('image-processor')

      // 加载图像
      ctx.drawImage(imagePath, 0, 0)

      // 根据orientation进行旋转
      switch (orientation) {
      case 'right':
        ctx.rotate(Math.PI / 2)
        break
      case 'down':
        ctx.rotate(Math.PI)
        break
      case 'left':
        ctx.rotate(-Math.PI / 2)
        break
      }

      ctx.draw(false, () => {
        // 导出旋转后的图像
        wx.canvasToTempFilePath({
          canvasId: 'image-processor',
          success: (res) => resolve(res.tempFilePath),
          fail: reject
        })
      })
    })
  }

  /**
   * 增强图像（调整亮度、对比度）
   */
  private static async enhanceImage(imagePath: string): Promise<string> {
    // 这里可以集成图像增强算法
    // 或者调用服务端的图像增强API
    return imagePath // 暂时返回原图
  }

  /**
   * 标准化图像尺寸
   */
  private static async standardizeImageSize(imagePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      wx.compressImage({
        src: imagePath,
        quality: 85,
        success: (res) => resolve(res.tempFilePath),
        fail: reject
      })
    })
  }

  /**
   * 批量处理多张图像
   */
  static async processBatchImages(imagePaths: string[]): Promise<ProcessingResult[]> {
    const results: ProcessingResult[] = []

    // 并行处理多张图像
    const promises = imagePaths.map(path => this.processGoImage(path))

    try {
      const batchResults = await Promise.all(promises)
      results.push(...batchResults)
    } catch (error) {
      console.error('批量处理失败:', error)
      throw error
    }

    return results
  }

  /**
   * 比较两次识别结果
   */
  static compareResults(result1: ProcessingResult, result2: ProcessingResult): {
    similarity: number
    differences: Array<{
      position: { x: number, y: number }
      result1State: string
      result2State: string
    }>
  } {
    const differences: Array<{
      position: { x: number, y: number }
      result1State: string
      result2State: string
    }> = []

    let matchCount = 0
    const totalPositions = result1.boardPositions.length

    for (let i = 0; i < totalPositions; i++) {
      const pos1 = result1.boardPositions[i]
      const pos2 = result2.boardPositions[i]

      if (pos1.state === pos2.state) {
        matchCount++
      } else {
        differences.push({
          position: { x: pos1.x, y: pos1.y },
          result1State: pos1.state,
          result2State: pos2.state
        })
      }
    }

    const similarity = matchCount / totalPositions

    return { similarity, differences }
  }

  /**
   * 生成识别报告
   */
  static generateReport(result: ProcessingResult): {
    summary: string
    details: {
      processingTime: string
      confidence: string
      accuracy: string
      recommendations: string[]
    }
  } {
    const { stats, quality } = result
    const recommendations: string[] = []

    // 生成建议
    if (quality.confidence < 0.8) {
      recommendations.push('建议重新拍摄更清晰的照片')
    }

    if (stats.totalStones < 20) {
      recommendations.push('棋子数量较少，可能是序盘阶段')
    }

    if (quality.issues.length > 0) {
      recommendations.push('检测到一些问题，建议检查图像质量')
    }

    return {
      summary: `成功识别${stats.totalStones}个棋子（黑${stats.blackStones}，白${stats.whiteStones}），置信度${(quality.confidence * 100).toFixed(1)}%`,
      details: {
        processingTime: `${stats.processingTime}ms`,
        confidence: `${(quality.confidence * 100).toFixed(1)}%`,
        accuracy: quality.isValid ? '良好' : '需要改进',
        recommendations
      }
    }
  }

  /**
   * 导出识别数据
   */
  static exportDetectionData(result: ProcessingResult): {
    sgf: string
    json: string
    csv: string
  } {
    // SGF格式
    const sgf = this.convertToSGF(result.boardPositions, result.calibration.boardSize)

    // JSON格式
    const jsonData = {
      boardSize: result.calibration.boardSize,
      positions: result.boardPositions,
      detections: result.detections,
      stats: result.stats,
      timestamp: new Date().toISOString()
    }

    // CSV格式
    const csvLines = ['x,y,state,confidence']
    result.boardPositions.forEach(pos => {
      const detection = result.detections.find(d =>
        Math.abs(d.center.x - pos.x) < 10 && Math.abs(d.center.y - pos.y) < 10
      )
      const confidence = detection ? detection.confidence.toFixed(3) : '0'
      csvLines.push(`${pos.x},${pos.y},${pos.state},${confidence}`)
    })

    return {
      sgf,
      json: JSON.stringify(jsonData, null, 2),
      csv: csvLines.join('\n')
    }
  }

  /**
   * 转换为SGF格式
   */
  private static convertToSGF(positions: BoardPosition[], boardSize: number): string {
    let sgf = `(;FF[4]GM[1]SZ[${boardSize}]`

    const blackStones: string[] = []
    const whiteStones: string[] = []

    positions.forEach(pos => {
      if (pos.state !== 'empty') {
        const coord = this.positionToSGFCoord(pos.x, pos.y)
        if (pos.state === 'black') {
          blackStones.push(coord)
        } else {
          whiteStones.push(coord)
        }
      }
    })

    if (blackStones.length > 0) {
      sgf += `AB[${blackStones.join('][')}]`
    }
    if (whiteStones.length > 0) {
      sgf += `AW[${whiteStones.join('][')}]`
    }

    sgf += ')'
    return sgf
  }

  /**
   * 坐标转SGF格式
   */
  private static positionToSGFCoord(x: number, y: number): string {
    const letters = 'abcdefghijklmnopqrs'
    return letters[x] + letters[y]
  }
}
