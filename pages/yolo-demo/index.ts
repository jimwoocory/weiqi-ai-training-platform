// Light-YOLOv8 演示页面
Page({
  data: {
    selectedImage: '',
    detectionResult: null,
    showDemo: true,
    demoImages: [
      {
        id: 1,
        name: '标准19路棋盘',
        path: '/images/demo/board-19x19.jpg',
        description: '完整的19路围棋对局'
      },
      {
        id: 2,
        name: '13路棋盘',
        path: '/images/demo/board-13x13.jpg',
        description: '中盘阶段的13路棋局'
      },
      {
        id: 3,
        name: '复杂局面',
        path: '/images/demo/complex-game.jpg',
        description: '包含多个征子的复杂局面'
      }
    ]
  },

  onLoad() {
    wx.setNavigationBarTitle({
      title: 'Light-YOLOv8 围棋识别'
    })
  },

  /**
   * 选择演示图片
   */
  selectDemoImage(e: any) {
    const imageId = e.currentTarget.dataset.id
    const image = this.data.demoImages.find(img => img.id === imageId)

    if (image) {
      this.setData({
        selectedImage: image.path,
        showDemo: false
      })
    }
  },

  /**
   * 拍照识别
   */
  takePhoto() {
    wx.chooseImage({
      count: 1,
      sizeType: ['original'],
      sourceType: ['camera'],
      success: (res) => {
        this.setData({
          selectedImage: res.tempFilePaths[0],
          showDemo: false
        })
      }
    })
  },

  /**
   * 从相册选择
   */
  selectFromAlbum() {
    wx.chooseImage({
      count: 1,
      sizeType: ['original'],
      sourceType: ['album'],
      success: (res) => {
        this.setData({
          selectedImage: res.tempFilePaths[0],
          showDemo: false
        })
      }
    })
  },

  /**
   * 检测完成回调
   */
  onDetectComplete(e: any) {
    const { result, stats } = e.detail

    this.setData({
      detectionResult: result
    })

    wx.showToast({
      title: `识别完成！检测到${stats.totalStones}个棋子`,
      icon: 'success',
      duration: 2000
    })
  },

  /**
   * 检测错误回调
   */
  onDetectError(e: any) {
    const { error } = e.detail

    wx.showModal({
      title: '识别失败',
      content: error || '图像识别失败，请重试',
      showCancel: false
    })
  },

  /**
   * 导出结果
   */
  onExportResults(e: any) {
    const { data } = e.detail

    wx.showActionSheet({
      itemList: ['查看详情', '分享结果', '保存到相册'],
      success: (res) => {
        switch (res.tapIndex) {
        case 0:
          this.showResultDetails(data)
          break
        case 1:
          this.shareResults(data)
          break
        case 2:
          this.saveToAlbum(data)
          break
        }
      }
    })
  },

  /**
   * 显示结果详情
   */
  showResultDetails(data: any) {
    const content = `检测统计：
黑子：${data.stats.blackStones}个
白子：${data.stats.whiteStones}个
总计：${data.stats.totalStones}个
置信度：${(data.stats.confidence * 100).toFixed(1)}%
处理时间：${data.stats.processingTime}ms`

    wx.showModal({
      title: '识别结果详情',
      content,
      showCancel: false
    })
  },

  /**
   * 分享结果
   */
  shareResults(data: any) {
    wx.showShareMenu({
      withShareTicket: true
    })
  },

  /**
   * 保存到相册
   */
  saveToAlbum(data: any) {
    wx.showToast({
      title: '功能开发中',
      icon: 'none'
    })
  },

  /**
   * 返回演示选择
   */
  backToDemo() {
    this.setData({
      showDemo: true,
      selectedImage: '',
      detectionResult: null
    })
  },

  /**
   * 重新选择图片
   */
  selectNewImage() {
    this.setData({
      selectedImage: '',
      detectionResult: null
    })
  }
})
