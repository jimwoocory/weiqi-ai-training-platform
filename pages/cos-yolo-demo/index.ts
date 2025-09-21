// COS + YOLO 集成演示页面
import { YOLOCOSIntegration, YOLOCOSResult } from '../../utils/yolo-cos-integration'

interface PageData {
  isProcessing: boolean
  currentStep: string
  selectedImage: string
  processResult: YOLOCOSResult | null
  history: YOLOCOSResult[]
  statistics: any
  viewMode: string
  errorMessage: string
}

interface HistoryItem extends YOLOCOSResult {
  success: boolean
  processingTime?: number
  timestamp?: number
}

Page({
  data: {
    // 当前处理状态
    isProcessing: false,
    currentStep: '', // 'uploading' | 'detecting' | 'completed'

    // 选择的图片
    selectedImage: '',

    // 处理结果
    processResult: null as YOLOCOSResult | null,

    // 历史记录
    history: [] as YOLOCOSResult[],

    // 统计信息
    statistics: null,

    // 显示模式
    viewMode: 'result', // 'result' | 'history' | 'stats'

    // 错误信息
    errorMessage: ''
  } as PageData,

  integration: null as YOLOCOSIntegration | null,

  async onLoad() {
    console.log('COS + YOLO 演示页面加载')

    // 初始化集成服务
    this.integration = new YOLOCOSIntegration()

    // 加载历史记录
    this.loadHistory()

    // 加载统计信息
    this.loadStatistics()
  },

  /**
   * 拍照选择
   */
  async takePhoto() {
    try {
      const res = await wx.chooseMedia({
        count: 1,
        mediaType: ['image'],
        sourceType: ['camera'],
        camera: 'back'
      })

      if (res.tempFiles.length > 0) {
        const imagePath = res.tempFiles[0].tempFilePath
        this.setData({ selectedImage: imagePath })

        // 自动开始处理
        await this.processImage(imagePath)
      }

    } catch (error) {
      console.error('拍照失败:', error)
      wx.showToast({
        title: '拍照失败',
        icon: 'error'
      })
    }
  },

  /**
   * 相册选择
   */
  async chooseFromAlbum() {
    try {
      const res = await wx.chooseMedia({
        count: 1,
        mediaType: ['image'],
        sourceType: ['album']
      })

      if (res.tempFiles.length > 0) {
        const imagePath = res.tempFiles[0].tempFilePath
        this.setData({ selectedImage: imagePath })

        // 自动开始处理
        await this.processImage(imagePath)
      }

    } catch (error) {
      console.error('选择图片失败:', error)
      wx.showToast({
        title: '选择失败',
        icon: 'error'
      })
    }
  },

  /**
   * 处理图片：上传 + 检测
   */
  async processImage(imagePath: string) {
    if (!this.integration) {
      wx.showToast({
        title: '服务未初始化',
        icon: 'error'
      })
      return
    }

    this.setData({
      isProcessing: true,
      currentStep: 'uploading',
      errorMessage: ''
    })

    try {
      // 显示加载提示
      wx.showLoading({
        title: '正在上传...'
      })

      // 执行上传和检测
      const result = await this.integration.processImage(imagePath)

      wx.hideLoading()

      this.setData({
        processResult: result,
        currentStep: 'completed',
        isProcessing: false
      })

      // 保存到历史记录
      this.saveToHistory(result)

      // 显示成功提示
      wx.showToast({
        title: '处理完成',
        icon: 'success'
      })

    } catch (error) {
      wx.hideLoading()

      console.error('处理失败:', error)

      this.setData({
        isProcessing: false,
        currentStep: '',
        errorMessage: error instanceof Error ? error.message : '处理失败'
      })

      wx.showToast({
        title: '处理失败',
        icon: 'error'
      })
    }
  },

  /**
   * 保存到历史记录
   */
  saveToHistory(result: YOLOCOSResult) {
    try {
      const history = wx.getStorageSync('yolo_cos_history') || []
      history.unshift(result)

      // 只保留最近50条记录
      if (history.length > 50) {
        history.splice(50)
      }

      wx.setStorageSync('yolo_cos_history', history)

      // 更新页面数据
      this.setData({ history })

      // 更新统计信息
      this.loadStatistics()

    } catch (error) {
      console.error('保存历史记录失败:', error)
    }
  },

  /**
   * 加载历史记录
   */
  loadHistory() {
    try {
      const history = wx.getStorageSync('yolo_cos_history') || []
      this.setData({ history })
    } catch (error) {
      console.error('加载历史记录失败:', error)
    }
  },

  /**
   * 加载统计信息
   */
  loadStatistics() {
    try {
      const history = wx.getStorageSync('yolo_cos_history') || []

      if (history.length === 0) {
        this.setData({ statistics: null })
        return
      }

      // 计算统计信息
      const totalCount = history.length
      const successCount = history.filter((item: any) =>
        item.detectionResult && item.detectionResult.success).length
      const avgProcessTime = history.reduce((sum: number, item: any) =>
        sum + (item.processingInfo?.totalTime || 0), 0) / totalCount

      const statistics = {
        totalCount,
        successCount,
        successRate: successCount / totalCount,
        avgProcessTime: Math.round(avgProcessTime),
        lastProcessTime: history[0]?.timestamp || 0
      }

      this.setData({ statistics })

    } catch (error) {
      console.error('加载统计信息失败:', error)
    }
  },

  /**
   * 切换视图模式
   */
  switchViewMode(e: any) {
    const mode = e.currentTarget.dataset.mode
    this.setData({ viewMode: mode })
  },

  /**
   * 清空历史记录
   */
  clearAllHistory() {
    wx.showModal({
      title: '确认清空',
      content: '确定要清空所有历史记录吗？',
      confirmText: '清空',
      confirmColor: '#ff4444',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('yolo_cos_history')

          this.setData({
            history: [],
            statistics: null
          })

          wx.showToast({
            title: '已清空',
            icon: 'success'
          })
        }
      },
      fail: (error) => {
        console.error('清空历史记录失败:', error)
      }
    })
  },

  /**
   * 预览图片
   */
  previewImage(e: any) {
    const url = e.currentTarget.dataset.url

    if (url) {
      wx.previewImage({
        current: url,
        urls: [url],
        fail: (error) => {
          console.error('预览图片失败:', error)
          wx.showToast({
            title: '预览失败',
            icon: 'error'
          })
        }
      })
    }
  },

  /**
   * 复制链接
   */
  copyUrl(e: any) {
    const url = e.currentTarget.dataset.url

    if (url) {
      wx.setClipboardData({
        data: url,
        success: () => {
          wx.showToast({
            title: '已复制',
            icon: 'success'
          })
        }
      })
    }
  },

  /**
   * 分享结果
   */
  shareResult() {
    // 这里可以实现分享功能
    wx.showToast({
      title: '分享功能开发中',
      icon: 'none'
    })
  },

  /**
   * 重新处理
   */
  async reprocess() {
    if (this.data.selectedImage) {
      await this.processImage(this.data.selectedImage)
    }
  },

  /**
   * 格式化文件大小
   */
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  },

  /**
   * 格式化时间
   */
  formatTime(ms: number): string {
    return ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(1)}s`
  },

  /**
   * 格式化百分比
   */
  formatPercentage(value: number): string {
    return `${(value * 100).toFixed(1)}%`
  }
})
