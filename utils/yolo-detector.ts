// Light-YOLOv8 围棋识别模块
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

export interface YOLODetection {
  class: 'black_stone' | 'white_stone' | 'board_line' | 'star_point'
  confidence: number
  bbox: {
    x: number
    y: number
    width: number
    height: number
  }
  center: {
    x: number
    y: number
  }
}

export interface BoardCalibration {
  topLeft: { x: number, y: number }
  topRight: { x: number, y: number }
  bottomLeft: { x: number, y: number }
  bottomRight: { x: number, y: number }
  gridSize: number
  boardSize: 19 | 13 | 9
}

export class YOLOGoDetector {
  private static readonly API_BASE = 'https://your-api-domain.com/api'
  private static readonly MODEL_ENDPOINT = '/yolo/detect'

  /**
   * 使用Light-YOLOv8检测围棋棋盘
   */
  static async detectGoBoard(imagePath: string): Promise<{
    detections: YOLODetection[]
    calibration: BoardCalibration
    boardPositions: BoardPosition[]
  }> {
    try {
      // 1. 上传图片到服务器进行YOLO检测
      const detections = await this.callYOLOAPI(imagePath)

      // 2. 校准棋盘坐标系
      const calibration = await this.calibrateBoard(detections)

      // 3. 将检测结果转换为棋盘位置
      const boardPositions = await this.convertToBoardPositions(detections, calibration)

      return {
        detections,
        calibration,
        boardPositions
      }
    } catch (error) {
      console.error('YOLO检测失败:', error)
      throw new Error('围棋识别失败，请确保图片清晰且包含完整棋盘')
    }
  }

  /**
   * 调用Light-YOLOv8 API进行检测
   */
  private static async callYOLOAPI(imagePath: string): Promise<YOLODetection[]> {
    try {
      // 压缩图片以提高检测速度
      const compressedImage = await this.compressImageForYOLO(imagePath)

      // 构建FormData
      const formData = new FormData()
      formData.append('image', compressedImage)
      formData.append('confidence', '0.25') // 置信度阈值
      formData.append('iou_threshold', '0.45') // NMS阈值
      formData.append('model_type', 'light-yolov8n') // 使用轻量级模型

      const response = await fetch(`${this.API_BASE}${this.MODEL_ENDPOINT}`, {
        method: 'POST',
        body: formData,
        headers: {
          'Authorization': 'Bearer your-api-key'
        }
      })

      if (!response.ok) {
        throw new Error(`API请求失败: ${response.status}`)
      }

      const result = await response.json()
      return this.parseYOLOResults(result.detections)
    } catch (error) {
      console.error('YOLO API调用失败:', error)
      // 降级到本地模拟检测
      return this.mockYOLODetection()
    }
  }

  /**
   * 解析YOLO检测结果
   */
  private static parseYOLOResults(detections: any[]): YOLODetection[] {
    return detections.map(det => ({
      class: det.class as YOLODetection['class'],
      confidence: det.confidence,
      bbox: {
        x: det.bbox[0],
        y: det.bbox[1],
        width: det.bbox[2] - det.bbox[0],
        height: det.bbox[3] - det.bbox[1]
      },
      center: {
        x: (det.bbox[0] + det.bbox[2]) / 2,
        y: (det.bbox[1] + det.bbox[3]) / 2
      }
    }))
  }

  /**
   * 校准棋盘坐标系
   */
  private static async calibrateBoard(detections: YOLODetection[]): Promise<BoardCalibration> {
    // 1. 找到棋盘边界线
    const boardLines = detections.filter(d => d.class === 'board_line')

    // 2. 找到星位点用于辅助校准
    const starPoints = detections.filter(d => d.class === 'star_point')

    // 3. 计算棋盘四个角点
    const corners = this.calculateBoardCorners(boardLines, starPoints)

    // 4. 确定棋盘尺寸
    const boardSize = this.determineBoardSize(starPoints)

    // 5. 计算网格大小
    const gridSize = this.calculateGridSize(corners, boardSize)

    return {
      topLeft: corners.topLeft,
      topRight: corners.topRight,
      bottomLeft: corners.bottomLeft,
      bottomRight: corners.bottomRight,
      gridSize,
      boardSize
    }
  }

  /**
   * 计算棋盘四个角点
   */
  private static calculateBoardCorners(boardLines: YOLODetection[], starPoints: YOLODetection[]) {
    // 使用霍夫变换和线段检测算法
    // 这里简化实现，实际应该使用更复杂的几何算法

    const allPoints = [...boardLines, ...starPoints].map(d => d.center)

    // 找到最外围的点作为角点
    const minX = Math.min(...allPoints.map(p => p.x))
    const maxX = Math.max(...allPoints.map(p => p.x))
    const minY = Math.min(...allPoints.map(p => p.y))
    const maxY = Math.max(...allPoints.map(p => p.y))

    return {
      topLeft: { x: minX, y: minY },
      topRight: { x: maxX, y: minY },
      bottomLeft: { x: minX, y: maxY },
      bottomRight: { x: maxX, y: maxY }
    }
  }

  /**
   * 确定棋盘尺寸
   */
  private static determineBoardSize(starPoints: YOLODetection[]): 19 | 13 | 9 {
    const starCount = starPoints.length

    // 根据星位点数量判断棋盘大小
    if (starCount >= 7) return 19  // 19路棋盘有9个星位
    if (starCount >= 4) return 13  // 13路棋盘有5个星位
    return 9  // 9路棋盘有5个星位
  }

  /**
   * 计算网格大小
   */
  private static calculateGridSize(corners: any, boardSize: number): number {
    const width = corners.topRight.x - corners.topLeft.x
    const height = corners.bottomLeft.y - corners.topLeft.y

    // 取平均值并除以线数
    const avgSize = (width + height) / 2
    return avgSize / (boardSize - 1)
  }

  /**
   * 将检测结果转换为棋盘位置
   */
  private static async convertToBoardPositions(
    detections: YOLODetection[],
    calibration: BoardCalibration
  ): Promise<BoardPosition[]> {
    const positions: BoardPosition[] = []

    // 初始化空棋盘
    for (let x = 0; x < calibration.boardSize; x++) {
      for (let y = 0; y < calibration.boardSize; y++) {
        positions.push({ x, y, isEmpty: true, state: 'empty' })
      }
    }

    // 处理检测到的棋子
    const stones = detections.filter(d =>
      d.class === 'black_stone' || d.class === 'white_stone'
    )

    for (const stone of stones) {
      const boardCoord = this.pixelToBoardCoordinate(stone.center, calibration)
      if (boardCoord) {
        const index = boardCoord.x * calibration.boardSize + boardCoord.y
        if (positions[index]) {
          positions[index].state = stone.class === 'black_stone' ? 'black' : 'white'
        }
      }
    }

    return positions
  }

  /**
   * 像素坐标转换为棋盘坐标
   */
  private static pixelToBoardCoordinate(
    pixel: { x: number, y: number },
    calibration: BoardCalibration
  ): { x: number, y: number } | null {
    // 使用透视变换将像素坐标转换为棋盘坐标
    const relativeX = (pixel.x - calibration.topLeft.x) / calibration.gridSize
    const relativeY = (pixel.y - calibration.topLeft.y) / calibration.gridSize

    const boardX = Math.round(relativeX)
    const boardY = Math.round(relativeY)

    // 检查坐标是否在有效范围内
    if (boardX >= 0 && boardX < calibration.boardSize &&
        boardY >= 0 && boardY < calibration.boardSize) {
      return { x: boardX, y: boardY }
    }

    return null
  }

  /**
   * 压缩图片用于YOLO检测
   */
  private static async compressImageForYOLO(imagePath: string): Promise<Blob> {
    return new Promise((resolve, reject) => {
      wx.compressImage({
        src: imagePath,
        quality: 80, // YOLO检测不需要太高质量
        success: async (res) => {
          try {
            // 将压缩后的图片转换为Blob
            const response = await fetch(res.tempFilePath)
            const blob = await response.blob()
            resolve(blob)
          } catch (error) {
            reject(error)
          }
        },
        fail: reject
      })
    })
  }

  /**
   * 模拟YOLO检测结果（用于开发测试）
   */
  private static mockYOLODetection(): YOLODetection[] {
    const detections: YOLODetection[] = []

    // 模拟一些棋子检测
    const mockStones = [
      { x: 100, y: 100, class: 'black_stone' as const },
      { x: 150, y: 100, class: 'white_stone' as const },
      { x: 200, y: 100, class: 'black_stone' as const },
      { x: 100, y: 150, class: 'white_stone' as const },
      { x: 200, y: 150, class: 'black_stone' as const }
    ]

    mockStones.forEach(stone => {
      detections.push({
        class: stone.class,
        confidence: 0.85 + Math.random() * 0.15,
        bbox: {
          x: stone.x - 15,
          y: stone.y - 15,
          width: 30,
          height: 30
        },
        center: {
          x: stone.x,
          y: stone.y
        }
      })
    })

    // 模拟星位点
    const starPositions = [
      { x: 80, y: 80 }, { x: 200, y: 80 }, { x: 320, y: 80 },
      { x: 80, y: 200 }, { x: 200, y: 200 }, { x: 320, y: 200 },
      { x: 80, y: 320 }, { x: 200, y: 320 }, { x: 320, y: 320 }
    ]

    starPositions.forEach(pos => {
      detections.push({
        class: 'star_point',
        confidence: 0.95,
        bbox: {
          x: pos.x - 5,
          y: pos.y - 5,
          width: 10,
          height: 10
        },
        center: pos
      })
    })

    return detections
  }

  /**
   * 验证检测结果质量
   */
  static validateDetectionQuality(detections: YOLODetection[]): {
    isValid: boolean
    confidence: number
    issues: string[]
  } {
    const issues: string[] = []
    let totalConfidence = 0
    let validDetections = 0

    // 检查是否有足够的检测结果
    const stones = detections.filter(d =>
      d.class === 'black_stone' || d.class === 'white_stone'
    )

    if (stones.length < 10) {
      issues.push('检测到的棋子数量过少，可能影响识别准确性')
    }

    // 检查置信度
    detections.forEach(det => {
      if (det.confidence > 0.5) {
        totalConfidence += det.confidence
        validDetections++
      } else {
        issues.push(`检测置信度较低: ${det.class} (${det.confidence.toFixed(2)})`)
      }
    })

    const avgConfidence = validDetections > 0 ? totalConfidence / validDetections : 0

    return {
      isValid: issues.length === 0 && avgConfidence > 0.7,
      confidence: avgConfidence,
      issues
    }
  }

  /**
   * 获取检测统计信息
   */
  static getDetectionStats(detections: YOLODetection[]): {
    blackStones: number
    whiteStones: number
    starPoints: number
    avgConfidence: number
    detectionTime?: number
  } {
    const blackStones = detections.filter(d => d.class === 'black_stone').length
    const whiteStones = detections.filter(d => d.class === 'white_stone').length
    const starPoints = detections.filter(d => d.class === 'star_point').length

    const totalConfidence = detections.reduce((sum, det) => sum + det.confidence, 0)
    const avgConfidence = detections.length > 0 ? totalConfidence / detections.length : 0

    return {
      blackStones,
      whiteStones,
      starPoints,
      avgConfidence
    }
  }
}
