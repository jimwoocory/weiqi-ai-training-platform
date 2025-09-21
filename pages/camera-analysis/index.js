// pages/camera-analysis/index.js
const app = getApp()

Page({
  data: {
    showCamera: true,
    capturedImage: '',
    flashMode: 'off',
    isAnalyzing: false,
    analysisProgress: 0,
    analysisResult: null,
    analysisTime: '',
    historyList: []
  },

  onLoad() {
    console.log('拍照分析页面加载')
    this.checkCameraAuth()
    this.loadHistory()
  },

  onShow() {
    // 重新显示相机
    if (!this.data.capturedImage && !this.data.analysisResult) {
      this.setData({ showCamera: true })
    }
  },

  onHide() {
    // 隐藏相机
    this.setData({ showCamera: false })
  },

  // 检查相机权限
  checkCameraAuth() {
    wx.getSetting({
      success: (res) => {
        if (!res.authSetting['scope.camera']) {
          wx.authorize({
            scope: 'scope.camera',
            success: () => {
              console.log('相机权限授权成功')
            },
            fail: () => {
              wx.showModal({
                title: '需要相机权限',
                content: '请在设置中开启相机权限以使用拍照功能',
                confirmText: '去设置',
                success: (res) => {
                  if (res.confirm) {
                    wx.openSetting()
                  }
                }
              })
            }
          })
        }
      }
    })
  },

  // 拍照
  takePhoto() {
    const ctx = wx.createCameraContext()
    ctx.takePhoto({
      quality: 'high',
      success: (res) => {
        console.log('拍照成功:', res.tempImagePath)
        this.setData({
          capturedImage: res.tempImagePath,
          showCamera: false
        })
      },
      fail: (error) => {
        console.error('拍照失败:', error)
        wx.showToast({
          title: '拍照失败',
          icon: 'none'
        })
      }
    })
  },

  // 从相册选择
  chooseFromAlbum() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album'],
      success: (res) => {
        console.log('选择图片成功:', res.tempFilePaths[0])
        this.setData({
          capturedImage: res.tempFilePaths[0],
          showCamera: false
        })
      },
      fail: (error) => {
        console.error('选择图片失败:', error)
      }
    })
  },

  // 重新拍照
  retakePhoto() {
    this.setData({
      capturedImage: '',
      showCamera: true,
      analysisResult: null
    })
  },

  // 切换闪光灯
  toggleFlash() {
    const flashMode = this.data.flashMode === 'off' ? 'on' : 'off'
    this.setData({ flashMode })
  },

  // 分析图片
  async analyzeImage() {
    if (!this.data.capturedImage) {
      wx.showToast({
        title: '请先拍照或选择图片',
        icon: 'none'
      })
      return
    }

    this.setData({
      isAnalyzing: true,
      analysisProgress: 0
    })

    try {
      // 模拟分析进度
      this.simulateProgress()

      // 上传图片并分析
      const analysisResult = await this.uploadAndAnalyze(this.data.capturedImage)

      this.setData({
        analysisResult: analysisResult,
        analysisTime: app.formatDate(new Date(), 'YYYY-MM-DD HH:mm'),
        isAnalyzing: false,
        analysisProgress: 100
      })

      // 保存到历史记录
      this.saveToHistory(analysisResult)

      wx.showToast({
        title: '分析完成',
        icon: 'success'
      })

    } catch (error) {
      console.error('分析失败:', error)
      wx.showToast({
        title: '分析失败，请重试',
        icon: 'none'
      })
      this.setData({
        isAnalyzing: false,
        analysisProgress: 0
      })
    }
  },

  // 模拟分析进度
  simulateProgress() {
    let progress = 0
    const timer = setInterval(() => {
      progress += Math.random() * 15
      if (progress >= 95) {
        progress = 95
        clearInterval(timer)
      }
      this.setData({ analysisProgress: Math.floor(progress) })
    }, 200)
  },

  // 上传并分析图片
  async uploadAndAnalyze(imagePath) {
    // 模拟网络请求延迟
    await new Promise(resolve => setTimeout(resolve, 2000))

    // 模拟分析结果
    return {
      accuracy: 92,
      engine: 'KataGo',
      moveCount: 127,
      blackWinRate: 65,
      evaluation: '黑棋略优',
      suggestedMove: 'Q16',
      suggestions: [
        {
          title: '布局建议',
          content: '右上角可以考虑挂角，扩大优势',
          priority: 'high',
          priorityText: '重要'
        },
        {
          title: '中盘要点',
          content: '注意中央的厚势，避免被白棋反击',
          priority: 'medium',
          priorityText: '一般'
        },
        {
          title: '官子提醒',
          content: '左下角有较大官子，需要及时收官',
          priority: 'low',
          priorityText: '提醒'
        }
      ],
      variations: [
        {
          winRate: 68,
          moves: 'Q16 D4 R4 D16 Q4'
        },
        {
          winRate: 63,
          moves: 'R16 D16 Q4 D4 R4'
        },
        {
          winRate: 61,
          moves: 'D16 Q16 D4 R4 Q4'
        }
      ]
    }
  },

  // 保存到历史记录
  saveToHistory(result) {
    const historyItem = {
      id: Date.now(),
      image: this.data.capturedImage,
      time: app.formatDate(new Date(), 'MM-DD HH:mm'),
      result: result
    }

    let historyList = wx.getStorageSync('analysisHistory') || []
    historyList.unshift(historyItem)

    // 只保留最近20条记录
    if (historyList.length > 20) {
      historyList = historyList.slice(0, 20)
    }

    wx.setStorageSync('analysisHistory', historyList)
    this.loadHistory()
  },

  // 加载历史记录
  loadHistory() {
    const historyList = wx.getStorageSync('analysisHistory') || []
    this.setData({
      historyList: historyList.slice(0, 5) // 只显示最近5条
    })
  },

  // 查看历史记录
  viewHistory(e) {
    const id = e.currentTarget.dataset.id
    const historyList = wx.getStorageSync('analysisHistory') || []
    const historyItem = historyList.find(item => item.id === id)

    if (historyItem) {
      this.setData({
        capturedImage: historyItem.image,
        analysisResult: historyItem.result,
        analysisTime: historyItem.time,
        showCamera: false
      })
    }
  },

  // 保存分析结果
  saveAnalysis() {
    wx.showActionSheet({
      itemList: ['保存到相册', '保存为PDF', '发送给老师'],
      success: (res) => {
        switch (res.tapIndex) {
        case 0:
          this.saveToAlbum()
          break
        case 1:
          this.saveToPDF()
          break
        case 2:
          this.sendToTeacher()
          break
        }
      }
    })
  },

  // 保存到相册
  saveToAlbum() {
    wx.saveImageToPhotosAlbum({
      filePath: this.data.capturedImage,
      success: () => {
        wx.showToast({
          title: '已保存到相册',
          icon: 'success'
        })
      },
      fail: () => {
        wx.showToast({
          title: '保存失败',
          icon: 'none'
        })
      }
    })
  },

  // 保存为PDF
  saveToPDF() {
    wx.showToast({
      title: '功能开发中',
      icon: 'none'
    })
  },

  // 发送给老师
  sendToTeacher() {
    wx.navigateTo({
      url: '/pages/communication/index?type=send&content=analysis'
    })
  },

  // 分享分析结果
  shareAnalysis() {
    wx.showShareMenu({
      withShareTicket: true
    })
  },

  // 重新分析
  newAnalysis() {
    this.setData({
      capturedImage: '',
      analysisResult: null,
      showCamera: true
    })
  },

  // 跳转到历史页面
  goToHistory() {
    wx.navigateTo({
      url: '/pages/analysis-history/index'
    })
  },

  // 相机错误处理
  onCameraError(error) {
    console.error('相机错误:', error)
    wx.showToast({
      title: '相机启动失败',
      icon: 'none'
    })
  },

  // 分享功能
  onShareAppMessage() {
    return {
      title: '围棋AI分析结果',
      path: '/pages/camera-analysis/index',
      imageUrl: this.data.capturedImage
    }
  }
})
