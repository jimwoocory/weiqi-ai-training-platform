// 第三步：集成到拍照分析功能
import { UnifiedYOLOClient } from '../../utils/unified-yolo-client'
import { COSUploader } from '../../utils/cos-uploader'
import { YOLOCOSIntegration } from '../../utils/yolo-cos-integration'

// 辅助函数
function formatTime(timestamp: number): string {
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now.getTime() - date.getTime()

  if (diff < 60000) { // 1分钟内
    return '刚刚'
  } else if (diff < 3600000) { // 1小时内
    return `${Math.floor(diff / 60000)}分钟前`
  } else if (diff < 86400000) { // 1天内
    return `${Math.floor(diff / 3600000)}小时前`
  } else {
    return `${date.getMonth() + 1}/${date.getDate()}`
  }
}

interface CameraAnalysisData {
  // 图片相关
  currentImage: string
  imageHistory: string[]

  // YOLO 检测相关
  yoloClient: UnifiedYOLOClient | null
  detectionResult: any
  isDetecting: boolean

  // COS 上传相关
  uploadedImages: Array<{
    localPath: string
    cosUrl: string
    key: string
    timestamp: number
  }>

  // 集成服务
  integration: YOLOCOSIntegration | null

  // UI 状态
  showDetectionOverlay: boolean
  showUploadProgress: boolean
  uploadProgress: number

  // 配置
  detectionMode: 'local' | 'cloud' | 'simulator'
  autoUpload: boolean
  autoDetect: boolean

  // 统计信息
  stats: {
    totalDetections: number
    totalUploads: number
    avgDetectionTime: number
    successRate: number
    successRateText: string
    avgProcessingTime: number
    avgProcessingTimeText: string
  }
}

Page({
  data: {
    currentImage: '',
    imageHistory: [],
    yoloClient: null,
    detectionResult: null,
    isDetecting: false,
    uploadedImages: [],
    integration: null,
    showDetectionOverlay: false,
    showUploadProgress: false,
    uploadProgress: 0,
    detectionMode: 'cloud',
    autoUpload: true,
    autoDetect: true,
    stats: {
      totalDetections: 0,
      totalUploads: 0,
      avgDetectionTime: 0,
      successRate: 0,
      successRateText: '0.0%',
      avgProcessingTime: 0,
      avgProcessingTimeText: '0ms'
    }
  },

  onLoad() {
    wx.setNavigationBarTitle({ title: 'AI拍照分析' })
    this.initializeServices()
    this.loadUserPreferences()
  },

  /**
   * 初始化服务
   */
  async initializeServices() {
    try {
      // 初始化 YOLO 客户端
      const yoloClient = new UnifiedYOLOClient()

      // 初始化集成服务
      const integration = new YOLOCOSIntegration()

      this.setData({
        yoloClient,
        integration
      })

      // 检查服务状态
      await this.checkServicesHealth()

    } catch (error) {
      wx.showToast({
        title: '服务初始化失败',
        icon: 'error'
      })
    }
  },

  /**
   * 检查服务健康状态
   */
  async checkServicesHealth() {
    try {
      if (!this.data.yoloClient) return

      wx.showLoading({ title: '检查服务状态...' })

      const status = await this.data.yoloClient.checkServiceStatus()

      wx.hideLoading()

      if (!status.available) {
        wx.showModal({
          title: '服务状态',
          content: `${status.mode} 模式暂时不可用，已切换到模拟器模式`,
          showCancel: false
        })

        // 自动切换到可用模式
        await this.data.yoloClient.switchMode('simulator')
        this.setData({ detectionMode: 'simulator' })
      }

    } catch (error) {
      wx.hideLoading()
    }
  },

  /**
   * 拍照功能
   */
  async takePhoto() {
    try {
      const result = await new Promise<any>((resolve, reject) => {
        wx.chooseMedia({
          count: 1,
          mediaType: ['image'],
          sourceType: ['camera'],
          camera: 'back',
          success: resolve,
          fail: reject
        })
      })

      if (result.tempFiles && result.tempFiles.length > 0) {
        const imagePath = result.tempFiles[0].tempFilePath

        this.setData({
          currentImage: imagePath,
          imageHistory: [imagePath, ...this.data.imageHistory.slice(0, 9)] // 保留最近10张
        })

        // 自动处理
        if (this.data.autoUpload || this.data.autoDetect) {
          await this.processImage(imagePath)
        }
      }

    } catch (error) {
      wx.showToast({
        title: '拍照失败',
        icon: 'error'
      })
    }
  },

  /**
   * 选择图片
   */
  async chooseImage() {
    try {
      const result = await new Promise<any>((resolve, reject) => {
        wx.chooseMedia({
          count: 1,
          mediaType: ['image'],
          sourceType: ['album'],
          success: resolve,
          fail: reject
        })
      })

      if (result.tempFiles && result.tempFiles.length > 0) {
        const imagePath = result.tempFiles[0].tempFilePath

        this.setData({
          currentImage: imagePath,
          imageHistory: [imagePath, ...this.data.imageHistory.slice(0, 9)]
        })

        // 自动处理
        if (this.data.autoUpload || this.data.autoDetect) {
          await this.processImage(imagePath)
        }
      }

    } catch (error) {
      wx.showToast({
        title: '选择图片失败',
        icon: 'error'
      })
    }
  },

  /**
   * 处理图片（核心集成功能）
   */
  async processImage(imagePath: string) {
    if (!this.data.integration) {
      wx.showToast({
        title: '服务未初始化',
        icon: 'error'
      })
      return
    }

    try {
      this.setData({
        isDetecting: true,
        showUploadProgress: true,
        uploadProgress: 0
      })

      wx.showLoading({ title: '处理中...' })

      // 使用集成服务一键完成上传+检测
      const result = await this.data.integration.uploadAndDetect(
        imagePath,
        {
          confidence: 0.25,
          iouThreshold: 0.45,
          enableVisualization: true
        },
        // 进度回调
        (progress) => {
          this.setData({ uploadProgress: progress })
        }
      )

      wx.hideLoading()

      if (result.success) {
        // 更新检测结果
        this.setData({
          detectionResult: result.detection,
          showDetectionOverlay: true
        })

        // 保存上传记录
        if (result.upload) {
          const timestamp = Date.now()
          const uploadRecord = {
            localPath: imagePath,
            cosUrl: result.upload.url,
            key: result.upload.key,
            timestamp: timestamp,
            timeDisplay: formatTime(timestamp)
          }

          this.setData({
            uploadedImages: [uploadRecord, ...this.data.uploadedImages.slice(0, 19)] // 保留最近20条
          })
        }

        // 更新统计
        this.updateStats(result)

        // 显示结果
        this.showDetectionResults(result)

      } else {
        throw new Error(result.error || '处理失败')
      }

    } catch (error) {
      wx.hideLoading()

      wx.showModal({
        title: '处理失败',
        content: '图片处理失败，请重试',
        showCancel: false
      })
    } finally {
      this.setData({
        isDetecting: false,
        showUploadProgress: false,
        uploadProgress: 0
      })
    }
  },

  /**
   * 显示检测结果
   */
  showDetectionResults(result: any) {
    const detections = result.detection?.detections || []

    if (detections.length === 0) {
      wx.showModal({
        title: '检测结果',
        content: '未检测到围棋相关对象',
        showCancel: false
      })
      return
    }

    // 统计检测到的对象
    const stats = detections.reduce((acc: any, det: any) => {
      acc[det.class] = (acc[det.class] || 0) + 1
      return acc
    }, {})

    const statsText = Object.entries(stats)
      .map(([cls, count]) => `${this.getClassDisplayName(cls)}: ${count}个`)
      .join('\n')

    wx.showModal({
      title: '检测完成',
      content: `检测到以下对象：\n${statsText}\n\n处理时间: ${result.detection.processingTime}ms`,
      confirmText: '查看详情',
      cancelText: '确定',
      success: (res) => {
        if (res.confirm) {
          this.showDetailedResults(result)
        }
      }
    })
  },

  /**
   * 显示详细结果
   */
  showDetailedResults(result: any) {
    // 这里可以跳转到详细结果页面
    wx.navigateTo({
      url: `/pages/detection-result/index?data=${encodeURIComponent(JSON.stringify(result))}`
    })
  },

  /**
   * 获取类别显示名称
   */
  getClassDisplayName(className: string): string {
    const displayNames: Record<string, string> = {
      'go_board': '围棋棋盘',
      'black_stone': '黑子',
      'white_stone': '白子',
      'intersection': '交叉点',
      'star_point': '星位'
    }

    return displayNames[className] || className
  },

  /**
   * 更新统计信息
   */
  updateStats(result: any) {
    const stats = { ...this.data.stats }

    stats.totalDetections += 1
    if (result.upload) {
      stats.totalUploads += 1
    }

    // 更新平均检测时间
    const newTime = result.detection?.processingTime || 0
    stats.avgDetectionTime = Math.round(
      (stats.avgDetectionTime * (stats.totalDetections - 1) + newTime) / stats.totalDetections
    )

    // 更新成功率
    stats.successRate = result.success ?
      (stats.successRate * (stats.totalDetections - 1) + 1) / stats.totalDetections :
      (stats.successRate * (stats.totalDetections - 1)) / stats.totalDetections

    this.setData({
      stats,
      successRateDisplay: (stats.successRate * 100).toFixed(1)
    })

    // 保存到本地存储
    wx.setStorageSync('detection_stats', stats)
  },

  /**
   * 切换检测模式
   */
  async switchDetectionMode() {
    if (!this.data.yoloClient) return

    const modes = ['cloud', 'local', 'simulator']
    const currentIndex = modes.indexOf(this.data.detectionMode)
    const nextMode = modes[(currentIndex + 1) % modes.length] as 'cloud' | 'local' | 'simulator'

    try {
      wx.showLoading({ title: '切换模式...' })

      const success = await this.data.yoloClient.switchMode(nextMode)

      wx.hideLoading()

      if (success) {
        this.setData({ detectionMode: nextMode })
        wx.showToast({
          title: `已切换到${this.getModeDisplayName(nextMode)}模式`,
          icon: 'success'
        })
      } else {
        wx.showToast({
          title: '模式切换失败',
          icon: 'error'
        })
      }

    } catch (error) {
      wx.hideLoading()
    }
  },

  /**
   * 获取模式显示名称
   */
  getModeDisplayName(mode: string): string {
    const names: Record<string, string> = {
      'cloud': '云端',
      'local': '本地',
      'simulator': '模拟器'
    }
    return names[mode] || mode
  },

  /**
   * 格式化时间显示
   */
  formatTime(timestamp: number): string {
    return formatTime(timestamp)
  },

  /**
   * 切换自动上传
   */
  toggleAutoUpload() {
    const autoUpload = !this.data.autoUpload
    this.setData({ autoUpload })
    wx.setStorageSync('auto_upload', autoUpload)

    wx.showToast({
      title: autoUpload ? '已开启自动上传' : '已关闭自动上传',
      icon: 'success'
    })
  },

  /**
   * 切换自动检测
   */
  toggleAutoDetect() {
    const autoDetect = !this.data.autoDetect
    this.setData({ autoDetect })
    wx.setStorageSync('auto_detect', autoDetect)

    wx.showToast({
      title: autoDetect ? '已开启自动检测' : '已关闭自动检测',
      icon: 'success'
    })
  },

  /**
   * 查看历史记录
   */
  viewHistory() {
    wx.navigateTo({
      url: '/pages/detection-history/index'
    })
  },

  /**
   * 查看统计信息
   */
  viewStats() {
    const stats = this.data.stats
    const content = `总检测次数: ${stats.totalDetections}\n总上传次数: ${stats.totalUploads}\n平均检测时间: ${stats.avgDetectionTime}ms\n成功率: ${(stats.successRate * 100).toFixed(1)}%`

    wx.showModal({
      title: '使用统计',
      content: content,
      showCancel: false
    })
  },

  /**
   * 预览图片
   */
  previewImage(e: any) {
    const { url } = e.currentTarget.dataset

    wx.previewImage({
      urls: [url],
      current: url
    })
  },

  /**
   * 删除上传记录
   */
  async deleteUploadRecord(e: any) {
    const { index, key } = e.currentTarget.dataset

    try {
      const res = await new Promise<WechatMiniprogram.ShowModalSuccessCallbackResult>((resolve) => {
        wx.showModal({
          title: '确认删除',
          content: '确定要删除这条记录吗？这将同时删除云端文件。',
          success: resolve
        })
      })

      if (!res.confirm) return

      wx.showLoading({ title: '删除中...' })

      // 删除云端文件
      const deleteSuccess = await COSUploader.deleteImage(key)

      if (deleteSuccess) {
        // 删除本地记录
        const uploadedImages = [...this.data.uploadedImages]
        uploadedImages.splice(index, 1)
        this.setData({ uploadedImages })

        wx.showToast({
          title: '删除成功',
          icon: 'success'
        })
      } else {
        wx.showToast({
          title: '删除失败',
          icon: 'error'
        })
      }

    } catch (error) {
      wx.showToast({
        title: '删除失败',
        icon: 'error'
      })
    } finally {
      wx.hideLoading()
    }
  },

  /**
   * 加载用户偏好设置
   */
  loadUserPreferences() {
    try {
      const autoUpload = wx.getStorageSync('auto_upload')
      const autoDetect = wx.getStorageSync('auto_detect')
      const stats = wx.getStorageSync('detection_stats')

      const loadedStats = stats || this.data.stats
      this.setData({
        autoUpload: autoUpload !== false, // 默认开启
        autoDetect: autoDetect !== false, // 默认开启
        stats: loadedStats,
        successRateDisplay: (loadedStats.successRate * 100).toFixed(1)
      })

    } catch (error) {
      // 加载失败时使用默认值
    }
  },

  /**
   * 重置统计
   */
  resetStats() {
    wx.showModal({
      title: '重置统计',
      content: '确定要重置所有统计数据吗？',
      success: (res) => {
        if (res.confirm) {
          const resetStats = {
            totalDetections: 0,
            totalUploads: 0,
            avgDetectionTime: 0,
            successRate: 0
          }

          this.setData({
            stats: resetStats,
            successRateDisplay: '0.0'
          })
          wx.setStorageSync('detection_stats', resetStats)

          wx.showToast({
            title: '统计已重置',
            icon: 'success'
          })
        }
      }
    })
  },

  onUnload() {
    // 页面卸载时保存数据
    try {
      wx.setStorageSync('detection_stats', this.data.stats)
      wx.setStorageSync('auto_upload', this.data.autoUpload)
      wx.setStorageSync('auto_detect', this.data.autoDetect)
    } catch (error) {
      // 保存失败时忽略
    }
  }
})
