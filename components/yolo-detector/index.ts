// YOLO检测器组件
import { YOLOAPIClient } from '../../utils/yolo-api-client'
import { EnhancedImageProcessor } from '../../utils/enhanced-image-processor'

Component({
  properties: {
    // 图片路径
    imagePath: {
      type: String,
      value: ''
    },

    // 是否自动检测
    autoDetect: {
      type: Boolean,
      value: true
    },

    // 检测配置
    detectConfig: {
      type: Object,
      value: {
        confidence: 0.25,
        iouThreshold: 0.45,
        showOverlay: true,
        showLabels: false
      }
    }
  },

  data: {
    // 检测状态
    detecting: false,
    detectProgress: 0,

    // 检测结果
    detections: [],
    boardPositions: [],

    // 可视化
    canvasWidth: 300,
    canvasHeight: 300,
    overlayVisible: true,

    // 统计信息
    stats: {
      blackStones: 0,
      whiteStones: 0,
      totalStones: 0,
      confidence: 0,
      processingTime: 0
    }
  },

  lifetimes: {
    attached() {
      this.initYOLOClient()
      this.setupCanvas()
    },

    detached() {
      this.cleanup()
    }
  },

  observers: {
    'imagePath': function(newPath: string) {
      if (newPath && this.data.autoDetect) {
        this.startDetection()
      }
    }
  },

  methods: {
    /**
     * 初始化YOLO客户端
     */
    initYOLOClient() {
      this.yoloClient = new YOLOAPIClient({
        // 可以从全局配置或props获取
        baseURL: 'https://your-yolo-api.com/api',
        apiKey: 'your-api-key'
      })
    },

    /**
     * 设置Canvas
     */
    setupCanvas() {
      const query = this.createSelectorQuery()
      query.select('#detection-canvas').boundingClientRect((rect: any) => {
        if (rect) {
          this.setData({
            canvasWidth: rect.width,
            canvasHeight: rect.height
          })
        }
      }).exec()
    },

    /**
     * 开始检测
     */
    async startDetection() {
      if (!this.properties.imagePath || this.data.detecting) {
        return
      }

      try {
        this.setData({ detecting: true, detectProgress: 0 })

        // 触发开始事件
        this.triggerEvent('detectstart')

        // 执行检测
        const result = await EnhancedImageProcessor.processGoImage(this.properties.imagePath)

        // 更新数据
        this.setData({
          detecting: false,
          detectProgress: 100,
          detections: result.detections,
          boardPositions: result.boardPositions,
          stats: {
            blackStones: result.stats.blackStones,
            whiteStones: result.stats.whiteStones,
            totalStones: result.stats.totalStones,
            confidence: result.quality.confidence,
            processingTime: result.stats.processingTime
          }
        })

        // 绘制检测结果
        this.drawDetectionResults()

        // 触发完成事件
        this.triggerEvent('detectcomplete', {
          result,
          stats: this.data.stats
        })

      } catch (error) {
        console.error('检测失败:', error)

        this.setData({
          detecting: false,
          detectProgress: 0
        })

        // 触发错误事件
        this.triggerEvent('detecterror', {
          error: error.message
        })
      }
    },

    /**
     * 绘制检测结果
     */
    drawDetectionResults() {
      if (!this.data.overlayVisible) return

      const ctx = wx.createCanvasContext('detection-canvas', this)
      const { canvasWidth, canvasHeight } = this.data

      // 清空画布
      ctx.clearRect(0, 0, canvasWidth, canvasHeight)

      // 绘制检测框
      this.data.detections.forEach((detection: any, index: number) => {
        const { bbox, class: className, confidence } = detection

        // 设置颜色
        let color = '#ff0000'
        if (className === 'black_stone') color = '#000000'
        else if (className === 'white_stone') color = '#ffffff'
        else if (className === 'star_point') color = '#0000ff'

        // 绘制边框
        ctx.setStrokeStyle(color)
        ctx.setLineWidth(2)
        ctx.strokeRect(bbox.x, bbox.y, bbox.width, bbox.height)

        // 绘制标签（如果启用）
        if (this.properties.detectConfig.showLabels) {
          ctx.setFillStyle(color)
          ctx.setFontSize(12)
          ctx.fillText(
            `${className} ${(confidence * 100).toFixed(0)}%`,
            bbox.x,
            bbox.y - 5
          )
        }
      })

      ctx.draw()
    },

    /**
     * 切换覆盖层显示
     */
    toggleOverlay() {
      const newVisible = !this.data.overlayVisible
      this.setData({ overlayVisible: newVisible })

      if (newVisible) {
        this.drawDetectionResults()
      } else {
        const ctx = wx.createCanvasContext('detection-canvas', this)
        ctx.clearRect(0, 0, this.data.canvasWidth, this.data.canvasHeight)
        ctx.draw()
      }
    },

    /**
     * 重新检测
     */
    redetect() {
      this.startDetection()
    },

    /**
     * 导出检测结果
     */
    exportResults() {
      const exportData = {
        detections: this.data.detections,
        boardPositions: this.data.boardPositions,
        stats: this.data.stats,
        timestamp: new Date().toISOString()
      }

      this.triggerEvent('export', { data: exportData })
    },

    /**
     * 清理资源
     */
    cleanup() {
      // 清理定时器、事件监听等
    }
  }
})
