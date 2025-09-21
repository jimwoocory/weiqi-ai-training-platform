import { createStoreBehavior, storeBindings, pageStoreMixin } from '../../utils/store-helper'
import { aiAPI, uploadAPI } from '../../utils/api'
import { imageUtils, permissionUtils, generateId } from '../../utils/common'
import { BoardState, Position, StoneColor, AIAnalysis } from '../../types/index'

interface PageData {
  // 拍照状态
  isCapturing: boolean
  capturedImage: string

  // 识别状态
  isRecognizing: boolean
  recognitionProgress: number
  recognitionResult: {
    boardState: BoardState | null
    confidence: number
    confidenceText: string
    suggestions: string[]
  }

  // 分析状态
  isAnalyzing: boolean
  analysisProgress: number
  analysisResult: AIAnalysis | null

  // 界面状态
  showResult: boolean
  showAdjustment: boolean
  currentStep: 'capture' | 'recognize' | 'adjust' | 'analyze' | 'result'

  // 调整工具
  selectedTool: 'black' | 'white' | 'empty'
  boardSize: 19

  // 错误处理
  errorMessage: string
}

Page({
  behaviors: [createStoreBehavior(storeBindings.evaluation)],
  ...pageStoreMixin,

  data: {
    isCapturing: false,
    capturedImage: '',
    isRecognizing: false,
    recognitionProgress: 0,
    recognitionResult: {
      boardState: null,
      confidence: 0,
      confidenceText: '0%',
      suggestions: []
    },
    isAnalyzing: false,
    analysisProgress: 0,
    analysisResult: null,
    showResult: false,
    showAdjustment: false,
    currentStep: 'capture',
    selectedTool: 'black',
    boardSize: 19,
    errorMessage: ''
  } as PageData,

  onLoad() {
    console.log('拍照分析页面加载')
    this.initPage()
  },

  onShow() {
    // 检查相机权限
    this.checkCameraPermission()
  },

  onUnload() {
    // 清理临时文件
    this.cleanupTempFiles()
  },

  // 初始化页面
  async initPage() {
    wx.setNavigationBarTitle({
      title: '拍照分析'
    })

    // 初始化棋盘状态
    this.initBoardState()
  },

  // 初始化棋盘状态
  initBoardState() {
    const emptyBoard: BoardState = {
      size: 19,
      stones: [],
      currentPlayer: 'black',
      capturedStones: {
        black: 0,
        white: 0
      }
    }

    this.setData({
      'recognitionResult.boardState': emptyBoard
    })
  },

  // 检查相机权限
  async checkCameraPermission() {
    const hasPermission = await permissionUtils.checkCameraPermission()
    if (!hasPermission) {
      wx.showModal({
        title: '权限提示',
        content: '需要相机权限来拍照识别棋盘，请授权后使用',
        confirmText: '授权',
        success: async (res) => {
          if (res.confirm) {
            await permissionUtils.requestCameraPermission()
          }
        }
      })
    }
  },

  // 拍照
  async onTakePhoto() {
    try {
      this.setData({ isCapturing: true })

      // 检查权限
      const hasPermission = await permissionUtils.requestCameraPermission()
      if (!hasPermission) {
        this.showError('需要相机权限才能拍照')
        return
      }

      // 选择图片
      const images = await imageUtils.chooseImage(1, ['camera'])
      if (images.length === 0) return

      const imagePath = images[0]

      // 压缩图片
      const compressedImage = await imageUtils.compressImage(imagePath, 0.8)

      this.setData({
        capturedImage: compressedImage,
        currentStep: 'recognize'
      })

      // 自动开始识别
      await this.startRecognition()

    } catch (error) {
      console.error('拍照失败:', error)
      this.showError('拍照失败，请重试')
    } finally {
      this.setData({ isCapturing: false })
    }
  },

  // 从相册选择
  async onChooseFromAlbum() {
    try {
      const images = await imageUtils.chooseImage(1, ['album'])
      if (images.length === 0) return

      const imagePath = images[0]

      // 压缩图片
      const compressedImage = await imageUtils.compressImage(imagePath, 0.8)

      this.setData({
        capturedImage: compressedImage,
        currentStep: 'recognize'
      })

      // 自动开始识别
      await this.startRecognition()

    } catch (error) {
      console.error('选择图片失败:', error)
      this.showError('选择图片失败，请重试')
    }
  },

  // 开始识别
  async startRecognition() {
    try {
      this.setData({
        isRecognizing: true,
        recognitionProgress: 0,
        errorMessage: ''
      })

      // 模拟识别进度
      this.simulateProgress('recognition')

      // 上传图片
      const uploadResult = await uploadAPI.uploadImage(this.data.capturedImage, 'board')

      // 调用AI识别
      const recognitionResult = await aiAPI.recognizeBoard(uploadResult.data.url)

      this.setData({
        'recognitionResult.boardState': recognitionResult.data.boardState,
        'recognitionResult.confidence': recognitionResult.data.confidence,
        'recognitionResult.confidenceText': `${(recognitionResult.data.confidence * 100).toFixed(1)}%`,
        'recognitionResult.suggestions': recognitionResult.data.suggestions,
        currentStep: 'adjust',
        recognitionProgress: 100
      })

      // 显示识别结果
      this.showRecognitionResult(recognitionResult.data)

    } catch (error) {
      console.error('识别失败:', error)
      this.setData({
        errorMessage: '识别失败，请检查图片质量或重新拍照',
        currentStep: 'capture'
      })
    } finally {
      this.setData({ isRecognizing: false })
    }
  },

  // 显示识别结果
  showRecognitionResult(result: any) {
    const { confidence, suggestions } = result

    let message = `识别完成！置信度: ${(confidence * 100).toFixed(1)}%`

    if (confidence < 0.8) {
      message += '\n\n识别置信度较低，建议：'
      suggestions.forEach((suggestion: string, index: number) => {
        message += `\n${index + 1}. ${suggestion}`
      })
    }

    wx.showModal({
      title: '识别结果',
      content: message,
      confirmText: confidence < 0.8 ? '手动调整' : '开始分析',
      cancelText: '重新拍照',
      success: (res) => {
        if (res.confirm) {
          if (confidence < 0.8) {
            this.setData({ showAdjustment: true })
          } else {
            this.startAnalysis()
          }
        } else {
          this.resetToCapture()
        }
      }
    })
  },

  // 模拟进度更新
  simulateProgress(type: 'recognition' | 'analysis') {
    const progressKey = type === 'recognition' ? 'recognitionProgress' : 'analysisProgress'
    let progress = 0

    const timer = setInterval(() => {
      progress += Math.random() * 15
      if (progress >= 95) {
        progress = 95
        clearInterval(timer)
      }

      this.setData({
        [progressKey]: Math.floor(progress)
      })
    }, 200)
  },

  // 棋盘点击 - 手动调整
  onBoardTap(e: WechatMiniprogram.BaseEvent) {
    if (this.data.currentStep !== 'adjust') return

    const { x, y } = e.currentTarget.dataset
    const position: Position = { x: parseInt(x), y: parseInt(y) }

    this.adjustStone(position)
  },

  // 调整棋子
  adjustStone(position: Position) {
    const { boardState } = this.data.recognitionResult
    if (!boardState) return

    const stones = [...boardState.stones]
    const existingIndex = stones.findIndex(
      stone => stone.position.x === position.x && stone.position.y === position.y
    )

    if (existingIndex >= 0) {
      // 移除现有棋子
      stones.splice(existingIndex, 1)
    }

    // 添加新棋子（如果不是空）
    if (this.data.selectedTool !== 'empty') {
      stones.push({
        position,
        color: this.data.selectedTool
      })
    }

    this.setData({
      'recognitionResult.boardState.stones': stones
    })
  },

  // 选择调整工具
  onToolSelect(e: WechatMiniprogram.BaseEvent) {
    const { tool } = e.currentTarget.dataset
    this.setData({ selectedTool: tool })
  },

  // 完成调整
  onAdjustmentComplete() {
    this.setData({
      showAdjustment: false,
      currentStep: 'analyze'
    })
    this.startAnalysis()
  },

  // 开始AI分析
  async startAnalysis() {
    try {
      this.setData({
        isAnalyzing: true,
        analysisProgress: 0,
        currentStep: 'analyze'
      })

      // 模拟分析进度
      this.simulateProgress('analysis')

      const { boardState } = this.data.recognitionResult
      if (!boardState) {
        throw new Error('棋盘状态无效')
      }

      // 调用AI分析
      const analysisResult = await aiAPI.analyzePosition(boardState)

      this.setData({
        analysisResult: analysisResult.data,
        analysisProgress: 100,
        currentStep: 'result',
        showResult: true
      })

      // 保存评测记录
      await this.saveEvaluation(analysisResult.data)

    } catch (error) {
      console.error('分析失败:', error)
      this.showError('分析失败，请重试')
    } finally {
      this.setData({ isAnalyzing: false })
    }
  },

  // 保存评测记录
  async saveEvaluation(analysis: AIAnalysis) {
    try {
      const { boardState } = this.data.recognitionResult
      if (!boardState) return

      const evaluationData = {
        type: 'photo' as const,
        boardState,
        imageUrl: this.data.capturedImage
      }

      // 调用API保存
      // const result = await evaluationAPI.createEvaluation(evaluationData)

      // 暂时保存到本地store
      const evaluation = {
        id: generateId('eval_'),
        userId: 'current_user',
        type: 'photo' as const,
        boardState,
        aiAnalysis: analysis,
        userLevel: 0,
        score: analysis.evaluation || 0,
        feedback: analysis.analysis || '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }

      // 添加到评测历史
      // evaluationStore.addEvaluation(evaluation)

    } catch (error) {
      console.error('保存评测失败:', error)
    }
  },

  // 查看详细分析
  onViewDetailedAnalysis() {
    if (!this.data.analysisResult) return

    wx.navigateTo({
      url: `/pages/analysis-detail/index?data=${encodeURIComponent(JSON.stringify(this.data.analysisResult))}`
    })
  },

  // 分享结果
  onShareResult() {
    // 实现分享功能
    wx.showShareMenu({
      withShareTicket: true
    })
  },

  // 重新开始
  onRestart() {
    this.resetToCapture()
  },

  // 重置到拍照状态
  resetToCapture() {
    this.setData({
      capturedImage: '',
      isRecognizing: false,
      recognitionProgress: 0,
      isAnalyzing: false,
      analysisProgress: 0,
      analysisResult: null,
      showResult: false,
      showAdjustment: false,
      currentStep: 'capture',
      errorMessage: ''
    })

    this.initBoardState()
  },

  // 清理临时文件
  cleanupTempFiles() {
    // 清理临时图片文件
    if (this.data.capturedImage) {
      // wx.removeSavedFile 等清理操作
    }
  },

  // 页面分享
  onShareAppMessage() {
    return {
      title: '我在棋迹成长中心进行了AI分析',
      path: '/pages/camera-analysis/index',
      imageUrl: '/images/share-analysis.png'
    }
  }
})
