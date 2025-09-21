// YOLO 模拟器 - 用于离线测试和演示
export interface YOLOSimulationResult {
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
}

export class YOLOSimulator {
  /**
   * 模拟围棋检测
   */
  static async simulateDetection(imagePath: string): Promise<YOLOSimulationResult> {
    // 模拟处理时间
    const processingTime = Math.random() * 200 + 50 // 50-250ms

    await new Promise(resolve => setTimeout(resolve, processingTime))

    // 生成模拟检测结果
    const detections = this.generateMockDetections()

    return {
      success: true,
      detections,
      processingTime: Math.round(processingTime),
      modelInfo: {
        version: 'simulator-v1.0',
        inputSize: [640, 640]
      }
    }
  }

  /**
   * 生成模拟检测数据
   */
  private static generateMockDetections() {
    const mockClasses = ['go_board', 'black_stone', 'white_stone', 'intersection']
    const detections = []

    // 随机生成1-5个检测结果
    const count = Math.floor(Math.random() * 5) + 1

    for (let i = 0; i < count; i++) {
      const cls = mockClasses[Math.floor(Math.random() * mockClasses.length)]
      const confidence = Math.random() * 0.4 + 0.6 // 0.6-1.0

      // 随机生成边界框
      const x1 = Math.random() * 400 + 50
      const y1 = Math.random() * 400 + 50
      const x2 = x1 + Math.random() * 100 + 20
      const y2 = y1 + Math.random() * 100 + 20

      detections.push({
        class: cls,
        confidence: Math.round(confidence * 100) / 100,
        bbox: [Math.round(x1), Math.round(y1), Math.round(x2), Math.round(y2)] as [number, number, number, number]
      })
    }

    return detections
  }

  /**
   * 检查模拟器状态
   */
  static async checkStatus(): Promise<{
    available: boolean
    latency: number
  }> {
    return {
      available: true,
      latency: 0
    }
  }
}
