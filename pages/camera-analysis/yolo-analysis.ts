// YOLO分析页面逻辑
import { createStoreBehavior, storeBindings, pageStore } from '../../store/index'
import { EnhancedImageProcessor, ProcessingResult } from '../../utils/enhanced-image-processor'
import { YOLODetection } from '../../utils/yolo-detector'
import { PermissionManager } from '../../utils/permission'
import { StorageManager } from '../../utils/storage'

interface YOLOAnalysisPageData {
  // 相机相关
  cameraAuthorized: boolean

  // 图像处理
  selectedImagePath: string
  processingStatus: 'idle' | 'preprocessing' | 'detecting' | 'analyzing' | 'completed' | 'error'
  processingProgress: number

  // YOLO检测结果
  detectionResult: ProcessingResult | null
  detections: YOLODetection[]

  // 可视化
  showDetectionOverlay: boolean
  showConfidenceLabels: boolean
  selectedDetection: YOLODetection | null

  // 统计信息
  processingTime: number
  detectionStats: {
    blackStones: number
    whiteStones: number
    totalStones: number
    avgConfidence: number
  }

  // 质量评估
  qualityReport: {
    isValid: boolean
    confidence: number
    issues: string[]
    recommendations: string[]
  }
}

Page({
  data: {
    cameraAuthorized: false,
    selectedImagePath: '',
    processingStatus: 'idle' as 'idle' | 'preprocessing' | 'detecting' | 'analyzing' | 'completed' | 'error',
    processingProgress: 0,
    detectionResult: null,
    detections: [],
    showDetectionOverlay: true,
    showConfidenceLabels: false,
    selectedDetection: null,
    processingTime: 0,
    detectionStats: {
      blackStones: 0,
      whiteStones: 0,
      totalStones: 0,
      avgConfidence: 0
    },
    qualityReport: {
      isValid: false,
      confidence: 0,
      issues: [],
      recommendations: []
    }
  },

  onLoad() {
    this.checkCameraAuth()
    this.initializeYOLOProcessor()
  },

  onUnload() {
    // 页面卸载时的清理工作
  },

  /**
   * 检查相机权限
   */
  async checkCameraAuth() {
    try {
      const hasPermission = await PermissionManager.checkCameraPermission()
      this.setData({ cameraAuthorized: hasPermission })

      if (!hasPermission) {
        const granted = await PermissionManager.ensurePermission('camera')
        this.setData({ cameraAuthorized: granted })
      }
    } catch (error) {
      this.setData({ cameraAuthorized: false })
    }
  },

  /**
   * 初始化YOLO处理器
   */
  initializeYOLOProcessor() {
    wx.setNavigationBarTitle({
      title: 'AI围棋识别'
    })

    // 预热YOLO模型（如果需要）
    this.preloadYOLOModel()
  },

  /**
   * 预加载YOLO模型
   */
  async preloadYOLOModel() {
    try {
      // 这里可以预加载模型或进行初始化
    } catch (error) {
      // 模型预加载失败处理
    }
  },

  /**
   * 拍照
   */
  async takePhoto() {
    if (!this.data.cameraAuthorized) {
      wx.showToast({
        title: '请先授权相机权限',
        icon: 'none'
      })
      return
    }

    try {
      wx.chooseImage({
        count: 1,
        sizeType: ['original'],
        sourceType: ['camera'],
        success: (res) => {
          const imagePath = res.tempFilePaths[0]
          this.setData({ selectedImagePath: imagePath })
          this.processImageWithYOLO(imagePath)
        },
        fail: (error) => {
          wx.showToast({
            title: '拍照失败，请重试',
            icon: 'none'
          })
        }
      })
    } catch (error) {
      // 拍照异常处理
    }
  },

  /**
   * 从相册选择
   */
  async selectFromAlbum() {
    try {
      wx.chooseImage({
        count: 1,
        sizeType: ['original'],
        sourceType: ['album'],
        success: (res) => {
          const imagePath = res.tempFilePaths[0]
          this.setData({ selectedImagePath: imagePath })
          this.processImageWithYOLO(imagePath)
        },
        fail: (error) => {
          wx.showToast({
            title: '选择图片失败',
            icon: 'none'
          })
        }
      })
    } catch (error) {
      // 选择图片异常处理
    }
  },

  /**
   * 使用YOLO处理图像
   */
  async processImageWithYOLO(imagePath: string) {
    const startTime = Date.now()

    try {
      // 1. 开始处理
      this.setData({
        processingStatus: 'preprocessing',
        processingProgress: 10
      })

      wx.showLoading({ title: '预处理图像...' })

      // 2. 图像预处理阶段
      await this.simulateProgress('preprocessing', 30)

      // 3. YOLO检测阶段
      this.setData({ processingStatus: 'detecting' })
      wx.showLoading({ title: 'AI识别中...' })

      await this.simulateProgress('detecting', 70)

      // 4. 执行YOLO检测
      const result = await EnhancedImageProcessor.processGoImage(imagePath)

      // 5. 分析结果
      this.setData({ processingStatus: 'analyzing' })
      wx.showLoading({ title: '分析结果...' })

      await this.simulateProgress('analyzing', 90)

      // 6. 生成报告
      const report = EnhancedImageProcessor.generateReport(result)

      // 7. 更新数据
      const processingTime = Date.now() - startTime

      this.setData({
        processingStatus: 'completed',
        processingProgress: 100,
        detectionResult: result,
        detections: result.detections,
        processingTime,
        detectionStats: {
          blackStones: result.stats.blackStones,
          whiteStones: result.stats.whiteStones,
          totalStones: result.stats.totalStones,
          avgConfidence: 0 // 临时修复，移除不存在的属性
        },
        qualityReport: {
          isValid: result.quality.isValid,
          confidence: result.quality.confidence,
          issues: result.quality.issues,
          recommendations: report.details.recommendations
        }
      })

      wx.hideLoading()

      // 8. 保存结果
      await this.saveDetectionResult(result, processingTime)

      // 9. 显示结果
      this.showDetectionResults(result, report)

    } catch (error: any) {
      this.setData({
        processingStatus: 'error',
        processingProgress: 0
      })

      wx.hideLoading()
      wx.showModal({
        title: '识别失败',
        content: error.message || '图像识别失败，请重试',
        showCancel: false
      })
    }
  },

  /**
   * 模拟处理进度
   */
  async simulateProgress(stage: string, targetProgress: number) {
    const currentProgress = this.data.processingProgress
    const step = (targetProgress - currentProgress) / 10

    for (let i = 0; i < 10; i++) {
      await new Promise(resolve => setTimeout(resolve, 100))
      this.setData({
        processingProgress: Math.min(currentProgress + step * (i + 1), targetProgress)
      })
    }
  },

  /**
   * 显示检测结果
   */
  showDetectionResults(result: ProcessingResult, report: any) {
    const { stats, quality } = result

    let title = '识别完成'
    let content = `检测到 ${stats.totalStones} 个棋子\n`
    content += `黑子: ${stats.blackStones}，白子: ${stats.whiteStones}\n`
    content += `置信度: ${(quality.confidence * 100).toFixed(1)}%\n`
    content += `处理时间: ${stats.processingTime}ms`

    if (!quality.isValid) {
      title = '识别完成（质量待改进）'
      content += '\n\n建议重新拍摄更清晰的照片'
    }

    wx.showModal({
      title,
      content,
      confirmText: '查看详情',
      cancelText: '重新拍摄',
      success: (res) => {
        if (res.cancel) {
          this.resetDetection()
        } else {
          this.showDetailedResults()
        }
      }
    })
  },

  /**
   * 显示详细结果
   */
  showDetailedResults() {
    // 跳转到详细结果页面或显示详细信息
    const result = this.data.detectionResult
    if (!result) return

    const exportData = EnhancedImageProcessor.exportDetectionData(result)

    wx.navigateTo({
      url: `/pages/detection-results/index?data=${encodeURIComponent(JSON.stringify({
        result,
        exportData
      }))}`
    })
  },

  /**
   * 保存检测结果
   */
  async saveDetectionResult(result: ProcessingResult, processingTime: number) {
    try {
      const analysisResult = {
        stones: result.detections.map(d => ({
          x: d.center.x,
          y: d.center.y,
          color: d.class === 'black_stone' ? 'black' : 'white' as 'black' | 'white',
          confidence: d.confidence
        })),
        boardState: [result.boardPositions], // 修复：包装为二维数组
        confidence: result.quality.confidence,
        processingTime,
        timestamp: Date.now()
      }

      await StorageManager.saveAnalysisResult(analysisResult)
    } catch (error) {
      // 保存结果失败处理
    }
  },

  /**
   * 重置检测
   */
  resetDetection() {
    this.setData({
      selectedImagePath: '',
      processingStatus: 'idle',
      processingProgress: 0,
      detectionResult: null,
      detections: [],
      selectedDetection: null,
      processingTime: 0,
      detectionStats: {
        blackStones: 0,
        whiteStones: 0,
        totalStones: 0,
        avgConfidence: 0
      },
      qualityReport: {
        isValid: false,
        confidence: 0,
        issues: [],
        recommendations: []
      }
    })
  },

  /**
   * 切换检测覆盖层显示
   */
  toggleDetectionOverlay() {
    this.setData({
      showDetectionOverlay: !this.data.showDetectionOverlay
    })
  },

  /**
   * 切换置信度标签显示
   */
  toggleConfidenceLabels() {
    this.setData({
      showConfidenceLabels: !this.data.showConfidenceLabels
    })
  },

  /**
   * 选择检测对象
   */
  onDetectionTap(e: any) {
    const index = e.currentTarget.dataset.index
    const detection = this.data.detections[index]

    this.setData({
      selectedDetection: detection
    })

    // 显示检测详情
    wx.showModal({
      title: '检测详情',
      content: `类型: ${detection.class}\n置信度: ${(detection.confidence * 100).toFixed(1)}%\n位置: (${detection.center.x.toFixed(0)}, ${detection.center.y.toFixed(0)})`,
      showCancel: false
    })
  },

  /**
   * 导出结果
   */
  async exportResults() {
    const result = this.data.detectionResult
    if (!result) {
      wx.showToast({
        title: '没有可导出的结果',
        icon: 'none'
      })
      return
    }

    try {
      const exportData = EnhancedImageProcessor.exportDetectionData(result)

      wx.showActionSheet({
        itemList: ['导出SGF', '导出JSON', '导出CSV', '分享结果'],
        success: (res) => {
          switch (res.tapIndex) {
          case 0:
            this.exportSGF(exportData.sgf)
            break
          case 1:
            this.exportJSON(exportData.json)
            break
          case 2:
            this.exportCSV(exportData.csv)
            break
          case 3:
            this.shareResults()
            break
          }
        }
      })
    } catch (error) {
      wx.showToast({
        title: '导出失败',
        icon: 'none'
      })
    }
  },

  /**
   * 导出SGF格式
   */
  exportSGF(sgfData: string) {
    // 这里可以保存到本地或分享
    wx.setClipboardData({
      data: sgfData,
      success: () => {
        wx.showToast({
          title: 'SGF已复制到剪贴板',
          icon: 'success'
        })
      }
    })
  },

  /**
   * 导出JSON格式
   */
  exportJSON(jsonData: string) {
    wx.setClipboardData({
      data: jsonData,
      success: () => {
        wx.showToast({
          title: 'JSON已复制到剪贴板',
          icon: 'success'
        })
      }
    })
  },

  /**
   * 导出CSV格式
   */
  exportCSV(csvData: string) {
    wx.setClipboardData({
      data: csvData,
      success: () => {
        wx.showToast({
          title: 'CSV已复制到剪贴板',
          icon: 'success'
        })
      }
    })
  },

  /**
   * 分享结果
   */
  shareResults() {
    const result = this.data.detectionResult
    if (!result) return

    wx.showShareMenu({
      withShareTicket: true
    })
  },

  /**
   * 生成唯一ID
   */
  generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2)
  }
})
