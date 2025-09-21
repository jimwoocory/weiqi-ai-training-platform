// YOLO 测试页面
import { UnifiedYOLOClient } from '../../utils/unified-yolo-client'

Page({
  data: {
    // 服务状态
    serviceStatus: null,
    isCheckingService: false,

    // 检测相关
    imagePath: '',
    detectionResult: null,
    isDetecting: false,

    // 配额信息
    quotaInfo: null,

    // 模型信息
    modelInfo: null,

    // 测试图片列表
    testImages: [
      '/images/test-go-board-1.jpg',
      '/images/test-go-board-2.jpg',
      '/images/test-go-board-3.jpg'
    ],

    // 检测历史
    detectionHistory: []
  },

  async onLoad() {
    console.log('YOLO测试页面加载')

    // 初始化 YOLO 客户端
    this.yoloClient = new UnifiedYOLOClient()

    // 检查服务状态
    await this.checkServiceStatus()

    // 获取配额信息
    await this.loadQuotaInfo()

    // 获取模型信息
    await this.loadModelInfo()

    // 加载检测历史
    this.loadDetectionHistory()
  },

  /**
   * 检查服务状态
   */
  async checkServiceStatus() {
    this.setData({ isCheckingService: true })

    try {
      console.log('检查 Ultralytics HUB 服务状态...')

      const status = await this.yoloClient.checkServiceStatus()

      this.setData({
        serviceStatus: status,
        isCheckingService: false
      })

      if (status.available) {
        wx.showToast({
          title: `服务正常 (${status.latency}ms)`,
          icon: 'success'
        })
      } else {
        wx.showToast({
          title: '服务不可用',
          icon: 'error'
        })
      }

    } catch (error) {
      console.error('检查服务状态失败:', error)

      this.setData({
        serviceStatus: {
          available: false,
          error: error.message
        },
        isCheckingService: false
      })

      wx.showToast({
        title: '连接失败',
        icon: 'error'
      })
    }
  },

  /**
   * 获取配额信息
   */
  async loadQuotaInfo() {
    try {
      console.log('获取 Ultralytics HUB 配额信息...')

      const quota = await this.yoloClient.getUltralyticsQuota()

      if (quota && quota.success) {
        this.setData({ quotaInfo: quota.quota })

        console.log('配额信息:', quota.quota)

        // 检查配额是否充足
        if (quota.quota.remaining < 10) {
          wx.showModal({
            title: '配额警告',
            content: `剩余检测次数: ${quota.quota.remaining}/${quota.quota.limit}`,
            showCancel: false
          })
        }
      } else {
        console.log('无法获取配额信息:', quota)
      }

    } catch (error) {
      console.error('获取配额信息失败:', error)
    }
  },

  /**
   * 获取模型信息
   */
  async loadModelInfo() {
    try {
      console.log('获取模型信息...')

      const modelInfo = await this.yoloClient.getModelInfo()

      if (modelInfo && modelInfo.success) {
        this.setData({ modelInfo: modelInfo.model })
        console.log('模型信息:', modelInfo.model)
      } else {
        console.log('无法获取模型信息:', modelInfo)
      }

    } catch (error) {
      console.error('获取模型信息失败:', error)
    }
  },

  /**
   * 拍照测试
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
        this.setData({ imagePath })

        // 自动开始检测
        await this.startDetection(imagePath)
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
   * 选择相册图片
   */
  async chooseImage() {
    try {
      const res = await wx.chooseMedia({
        count: 1,
        mediaType: ['image'],
        sourceType: ['album']
      })

      if (res.tempFiles.length > 0) {
        const imagePath = res.tempFiles[0].tempFilePath
        this.setData({ imagePath })

        // 自动开始检测
        await this.startDetection(imagePath)
      }

    } catch (error) {
      console.error('选择图片失败:', error)
      wx.showToast({
        title: '选择图片失败',
        icon: 'error'
      })
    }
  },

  /**
   * 使用测试图片
   */
  async useTestImage(e: any) {
    const { index } = e.currentTarget.dataset
    const imagePath = this.data.testImages[index]

    this.setData({ imagePath })
    await this.startDetection(imagePath)
  },

  /**
   * 开始检测
   */
  async startDetection(imagePath: string) {
    if (!imagePath) {
      wx.showToast({
        title: '请先选择图片',
        icon: 'error'
      })
      return
    }

    this.setData({ isDetecting: true })

    const startTime = Date.now()

    try {
      console.log('开始 YOLO 检测:', imagePath)

      // 检查服务状态
      if (!this.data.serviceStatus?.available) {
        throw new Error('检测服务不可用')
      }

      // 执行检测
      const result = await this.yoloClient.detectGoBoard(imagePath)

      const processingTime = Date.now() - startTime

      console.log('检测结果:', result)

      this.setData({
        detectionResult: result,
        isDetecting: false
      })

      if (result.success) {
        wx.showToast({
          title: `检测完成 (${processingTime}ms)`,
          icon: 'success'
        })

        // 保存到检测历史
        this.saveDetectionHistory({
          imagePath,
          result,
          timestamp: Date.now(),
          processingTime
        })

        // 更新配额信息
        await this.loadQuotaInfo()

      } else {
        wx.showModal({
          title: '检测失败',
          content: result.error || '未知错误',
          showCancel: false
        })
      }

    } catch (error) {
      console.error('检测失败:', error)

      this.setData({ isDetecting: false })

      wx.showModal({
        title: '检测异常',
        content: error.message || '检测服务异常',
        showCancel: false
      })
    }
  },

  /**
   * 切换检测模式
   */
  async switchMode(e: any) {
    const { mode } = e.currentTarget.dataset

    try {
      wx.showLoading({ title: '切换模式中...' })

      const success = await this.yoloClient.switchMode(mode)

      wx.hideLoading()

      if (success) {
        wx.showToast({
          title: `已切换到${mode}模式`,
          icon: 'success'
        })

        // 重新检查服务状态
        await this.checkServiceStatus()
      } else {
        wx.showToast({
          title: '切换失败',
          icon: 'error'
        })
      }

    } catch (error) {
      wx.hideLoading()
      console.error('切换模式失败:', error)

      wx.showToast({
        title: '切换失败',
        icon: 'error'
      })
    }
  },

  /**
   * 保存检测历史
   */
  saveDetectionHistory(record: any) {
    try {
      const history = wx.getStorageSync('yolo_detection_history') || []
      history.unshift(record)

      // 只保留最近20条记录
      if (history.length > 20) {
        history.splice(20)
      }

      wx.setStorageSync('yolo_detection_history', history)

      this.setData({ detectionHistory: history })

    } catch (error) {
      console.error('保存检测历史失败:', error)
    }
  },

  /**
   * 加载检测历史
   */
  loadDetectionHistory() {
    try {
      const history = wx.getStorageSync('yolo_detection_history') || []
      this.setData({ detectionHistory: history })
    } catch (error) {
      console.error('加载检测历史失败:', error)
    }
  },

  /**
   * 清空检测历史
   */
  clearHistory() {
    wx.showModal({
      title: '确认清空',
      content: '确定要清空所有检测历史吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('yolo_detection_history')
          this.setData({ detectionHistory: [] })

          wx.showToast({
            title: '已清空历史',
            icon: 'success'
          })
        }
      }
    })
  },

  /**
   * 查看检测详情
   */
  viewDetectionDetail(e: any) {
    const { index } = e.currentTarget.dataset
    const record = this.data.detectionHistory[index]

    if (record) {
      // 显示详细信息
      const detections = record.result.detections || []
      const content = `检测对象: ${detections.length}个\n处理时间: ${record.processingTime}ms\n平均置信度: ${this.calculateAvgConfidence(detections).toFixed(2)}`

      wx.showModal({
        title: '检测详情',
        content,
        showCancel: false
      })
    }
  },

  /**
   * 计算平均置信度
   */
  calculateAvgConfidence(detections: any[]): number {
    if (detections.length === 0) return 0

    const sum = detections.reduce((acc, det) => acc + det.confidence, 0)
    return sum / detections.length
  },

  /**
   * 预览图片
   */
  previewImage(e: any) {
    const { url } = e.currentTarget.dataset

    if (url) {
      wx.previewImage({
        urls: [url],
        current: url
      })
    }
  },

  /**
   * 复制配置信息
   */
  copyConfig() {
    const config = this.yoloClient.getCurrentConfig()
    const configText = JSON.stringify(config, null, 2)

    wx.setClipboardData({
      data: configText,
      success: () => {
        wx.showToast({
          title: '配置已复制',
          icon: 'success'
        })
      }
    })
  },

  /**
   * 分享检测结果
   */
  onShareAppMessage() {
    const { detectionResult } = this.data

    if (detectionResult && detectionResult.success) {
      return {
        title: `YOLO检测到${detectionResult.detections.length}个对象`,
        path: '/pages/yolo-test/index'
      }
    }

    return {
      title: 'YOLO围棋检测测试',
      path: '/pages/yolo-test/index'
    }
  }
})
