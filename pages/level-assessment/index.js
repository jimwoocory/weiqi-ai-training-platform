// pages/level-assessment/index.js
const app = getApp()

Page({
  data: {
    currentStep: 'select', // 'select' | 'testing' | 'result'
    assessmentTypes: [
      {
        id: 'quick',
        name: '快速评测',
        description: '15分钟快速了解基础棋力',
        duration: '15分钟',
        icon: '/images/quick-test.png',
        features: ['基础死活', '简单手筋', '基本定式'],
        accuracy: 85,
        testCount: 1234,
        questionCount: 20
      },
      {
        id: 'comprehensive',
        name: '综合评测',
        description: '全面评估各项围棋技能',
        duration: '45分钟',
        icon: '/images/comprehensive-test.png',
        features: ['死活题', '手筋题', '定式选择', '形势判断', '官子计算'],
        accuracy: 95,
        testCount: 856,
        questionCount: 50
      },
      {
        id: 'professional',
        name: '专业评测',
        description: '深度分析，适合有一定基础的棋手',
        duration: '90分钟',
        icon: '/images/professional-test.png',
        features: ['复杂死活', '高级手筋', '布局理论', '中盘战术', '收官技巧'],
        accuracy: 98,
        testCount: 432,
        questionCount: 80
      }
    ],
    selectedType: null,
    currentQuestion: 1,
    totalQuestions: 0,
    remainingTime: '',
    currentQuestionData: null,
    selectedAnswer: null,
    allowSkip: true,
    showHint: false,
    assessmentResult: null,
    isLoading: false,
    loadingText: '',
    timer: null,
    startTime: null,
    answers: []
  },

  onLoad() {
    console.log('水平评测页面加载')
  },

  onUnload() {
    // 清理定时器
    if (this.data.timer) {
      clearInterval(this.data.timer)
    }
  },

  // 选择评测类型
  selectType(e) {
    const type = e.currentTarget.dataset.type

    wx.showModal({
      title: '开始评测',
      content: `确定开始${type.name}吗？评测过程中请勿退出页面。`,
      confirmText: '开始',
      success: (res) => {
        if (res.confirm) {
          this.startAssessment(type)
        }
      }
    })
  },

  // 开始评测
  async startAssessment(type) {
    this.setData({
      isLoading: true,
      loadingText: '正在准备题目...'
    })

    try {
      // 模拟加载题目
      await this.loadQuestions(type)

      this.setData({
        selectedType: type,
        currentStep: 'testing',
        totalQuestions: type.questionCount,
        currentQuestion: 1,
        startTime: Date.now(),
        isLoading: false
      })

      this.loadCurrentQuestion()
      this.startTimer(type.duration)

    } catch (error) {
      console.error('开始评测失败:', error)
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'none'
      })
      this.setData({ isLoading: false })
    }
  },

  // 加载题目
  async loadQuestions(type) {
    // 模拟网络请求延迟
    await new Promise(resolve => setTimeout(resolve, 2000))

    // 这里应该从服务器加载真实题目
    console.log(`加载${type.name}题目`)
  },

  // 加载当前题目
  loadCurrentQuestion() {
    const { currentQuestion, selectedType } = this.data

    // 模拟题目数据
    const questionTypes = ['board', 'choice', 'lifeDeath']
    const difficulties = ['easy', 'medium', 'hard']
    const difficultyTexts = { easy: '简单', medium: '中等', hard: '困难' }

    const questionType = questionTypes[Math.floor(Math.random() * questionTypes.length)]
    const difficulty = difficulties[Math.floor(Math.random() * difficulties.length)]

    let questionData = {
      id: currentQuestion,
      type: questionType,
      difficulty: difficulty,
      difficultyText: difficultyTexts[difficulty]
    }

    switch (questionType) {
    case 'board':
      questionData = {
        ...questionData,
        question: '黑先，如何处理这个局面？',
        boardImage: '/images/board-question.jpg',
        options: [
          { id: 'A', label: 'A', text: '直接打吃' },
          { id: 'B', label: 'B', text: '先手筋再打吃' },
          { id: 'C', label: 'C', text: '弃子取势' },
          { id: 'D', label: 'D', text: '补强自身' }
        ],
        correctAnswer: 'B',
        hint: '注意先手筋的妙用，可以获得更好的结果'
      }
      break
    case 'choice':
      questionData = {
        ...questionData,
        question: '在围棋中，"金角银边草肚皮"这句话主要说明了什么？',
        options: [
          { id: 'A', label: 'A', text: '角部价值最高' },
          { id: 'B', label: 'B', text: '边部容易做活' },
          { id: 'C', label: 'C', text: '中央难以围空' },
          { id: 'D', label: 'D', text: '以上都对' }
        ],
        correctAnswer: 'D',
        hint: '这是围棋的基本常识，体现了不同区域的价值差异'
      }
      break
    case 'lifeDeath':
      questionData = {
        ...questionData,
        question: '黑先，请找出正确的杀棋手段',
        boardPosition: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR',
        correctMoves: ['Q16', 'R17'],
        hint: '关键在于破眼，注意顺序很重要'
      }
      break
    }

    this.setData({
      currentQuestionData: questionData,
      selectedAnswer: null,
      showHint: false
    })
  },

  // 开始计时
  startTimer(duration) {
    const totalMinutes = parseInt(duration)
    let remainingSeconds = totalMinutes * 60

    const timer = setInterval(() => {
      remainingSeconds--

      const minutes = Math.floor(remainingSeconds / 60)
      const seconds = remainingSeconds % 60
      const timeText = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`

      this.setData({ remainingTime: timeText })

      if (remainingSeconds <= 0) {
        clearInterval(timer)
        this.timeUp()
      }
    }, 1000)

    this.setData({ timer })
  },

  // 时间到
  timeUp() {
    wx.showModal({
      title: '时间到',
      content: '评测时间已结束，系统将自动提交您的答案。',
      showCancel: false,
      success: () => {
        this.finishAssessment()
      }
    })
  },

  // 选择答案
  selectAnswer(e) {
    const answer = e.currentTarget.dataset.answer
    this.setData({ selectedAnswer: answer })
  },

  // 棋盘点击
  onBoardTouch(e) {
    if (this.data.currentQuestionData.type !== 'lifeDeath') return

    // 获取点击位置并转换为棋盘坐标
    const { x, y } = e.touches[0]
    // 这里需要实现坐标转换逻辑
    console.log('棋盘点击位置:', x, y)

    // 模拟选择落子位置
    this.setData({ selectedAnswer: 'Q16' })
  },

  // 跳过题目
  skipQuestion() {
    wx.showModal({
      title: '跳过题目',
      content: '跳过的题目将按错误处理，确定要跳过吗？',
      success: (res) => {
        if (res.confirm) {
          this.recordAnswer(null)
          this.nextQuestion()
        }
      }
    })
  },

  // 上一题
  previousQuestion() {
    if (this.data.currentQuestion > 1) {
      this.setData({
        currentQuestion: this.data.currentQuestion - 1
      })
      this.loadCurrentQuestion()

      // 恢复之前的答案
      const previousAnswer = this.data.answers[this.data.currentQuestion - 2]
      this.setData({ selectedAnswer: previousAnswer?.answer || null })
    }
  },

  // 下一题
  nextQuestion() {
    if (!this.data.selectedAnswer) {
      wx.showToast({
        title: '请选择答案',
        icon: 'none'
      })
      return
    }

    // 记录答案
    this.recordAnswer(this.data.selectedAnswer)

    if (this.data.currentQuestion >= this.data.totalQuestions) {
      // 完成评测
      this.finishAssessment()
    } else {
      // 下一题
      this.setData({
        currentQuestion: this.data.currentQuestion + 1
      })
      this.loadCurrentQuestion()
    }
  },

  // 记录答案
  recordAnswer(answer) {
    const answers = [...this.data.answers]
    const questionIndex = this.data.currentQuestion - 1

    answers[questionIndex] = {
      questionId: this.data.currentQuestionData.id,
      answer: answer,
      correctAnswer: this.data.currentQuestionData.correctAnswer,
      isCorrect: answer === this.data.currentQuestionData.correctAnswer,
      timestamp: Date.now()
    }

    this.setData({ answers })
  },

  // 显示提示
  showHint() {
    this.setData({ showHint: true })
  },

  // 隐藏提示
  hideHint() {
    this.setData({ showHint: false })
  },

  // 完成评测
  async finishAssessment() {
    this.setData({
      isLoading: true,
      loadingText: 'AI正在分析您的答案...'
    })

    // 清理定时器
    if (this.data.timer) {
      clearInterval(this.data.timer)
    }

    try {
      // 计算结果
      const result = await this.calculateResult()

      this.setData({
        currentStep: 'result',
        assessmentResult: result,
        isLoading: false
      })

      // 保存评测记录
      this.saveAssessmentRecord(result)

    } catch (error) {
      console.error('评测分析失败:', error)
      wx.showToast({
        title: '分析失败，请重试',
        icon: 'none'
      })
      this.setData({ isLoading: false })
    }
  },

  // 计算评测结果
  async calculateResult() {
    // 模拟AI分析延迟
    await new Promise(resolve => setTimeout(resolve, 3000))

    const { answers, selectedType, startTime } = this.data
    const correctCount = answers.filter(item => item.isCorrect).length
    const totalCount = answers.length
    const accuracy = Math.round((correctCount / totalCount) * 100)
    const duration = Math.round((Date.now() - startTime) / 1000 / 60) // 分钟

    // 根据准确率和题目类型计算等级
    let level, levelDescription, score

    if (accuracy >= 90) {
      level = '高段'
      levelDescription = '业余5段以上水平'
      score = 85 + Math.floor(Math.random() * 15)
    } else if (accuracy >= 75) {
      level = '中段'
      levelDescription = '业余2-4段水平'
      score = 70 + Math.floor(Math.random() * 15)
    } else if (accuracy >= 60) {
      level = '低段'
      levelDescription = '业余1段-2段水平'
      score = 55 + Math.floor(Math.random() * 15)
    } else if (accuracy >= 45) {
      level = '高级'
      levelDescription = '业余5级-1级水平'
      score = 40 + Math.floor(Math.random() * 15)
    } else {
      level = '初级'
      levelDescription = '业余10级-6级水平'
      score = 20 + Math.floor(Math.random() * 20)
    }

    return {
      score: score,
      level: level,
      levelDescription: levelDescription,
      accuracy: accuracy,
      correctCount: correctCount,
      totalCount: totalCount,
      duration: duration,
      overallComment: this.generateOverallComment(accuracy, selectedType),
      abilities: this.generateAbilityAnalysis(answers),
      suggestions: this.generateSuggestions(accuracy, selectedType),
      history: this.getHistoryData()
    }
  },

  // 生成整体评价
  generateOverallComment(accuracy, type) {
    const comments = {
      high: [
        '您展现出了优秀的围棋水平，各项技能都很均衡。',
        '您的围棋基础非常扎实，继续保持这种水准。',
        '您已经具备了相当高的围棋水平，可以挑战更高难度。'
      ],
      medium: [
        '您有良好的围棋基础，在某些方面还有提升空间。',
        '您的围棋水平处于中等偏上，继续努力会有更大进步。',
        '您在围棋的理解上已经有了一定深度，需要更多实战练习。'
      ],
      low: [
        '您正在围棋学习的路上，基础知识需要进一步巩固。',
        '您对围棋有一定了解，建议多做基础练习。',
        '您的围棋之路刚刚开始，坚持学习会有很大进步。'
      ]
    }

    let level = 'low'
    if (accuracy >= 75) level = 'high'
    else if (accuracy >= 60) level = 'medium'

    const levelComments = comments[level]
    return levelComments[Math.floor(Math.random() * levelComments.length)]
  },

  // 生成能力分析
  generateAbilityAnalysis(answers) {
    // 模拟各项能力得分
    return [
      { name: '死活计算', score: 70 + Math.floor(Math.random() * 30) },
      { name: '手筋运用', score: 60 + Math.floor(Math.random() * 40) },
      { name: '定式理解', score: 65 + Math.floor(Math.random() * 35) },
      { name: '形势判断', score: 55 + Math.floor(Math.random() * 45) },
      { name: '布局构思', score: 50 + Math.floor(Math.random() * 50) }
    ]
  },

  // 生成学习建议
  generateSuggestions(accuracy, type) {
    const allSuggestions = [
      '加强死活题练习，提高计算能力',
      '学习基本手筋，增强局部战斗力',
      '熟悉常见定式，提升布局效率',
      '多观摩高手对局，培养大局观',
      '参加实战对弈，积累实战经验',
      '系统学习围棋理论知识',
      '练习官子计算，提高收官技巧'
    ]

    // 根据准确率选择建议数量
    const suggestionCount = accuracy >= 75 ? 3 : accuracy >= 60 ? 4 : 5

    return allSuggestions
      .sort(() => Math.random() - 0.5)
      .slice(0, suggestionCount)
  },

  // 获取历史数据
  getHistoryData() {
    // 模拟历史评测数据
    return [
      { date: '03-01', score: 65 },
      { date: '03-08', score: 68 },
      { date: '03-15', score: 72 },
      { date: '03-22', score: 75 },
      { date: '今天', score: 78 }
    ]
  },

  // 保存评测记录
  saveAssessmentRecord(result) {
    const record = {
      id: Date.now(),
      type: this.data.selectedType.id,
      typeName: this.data.selectedType.name,
      result: result,
      timestamp: Date.now(),
      date: app.formatDate(new Date(), 'YYYY-MM-DD HH:mm')
    }

    let history = wx.getStorageSync('assessmentHistory') || []
    history.unshift(record)

    // 只保留最近20条记录
    if (history.length > 20) {
      history = history.slice(0, 20)
    }

    wx.setStorageSync('assessmentHistory', history)
  },

  // 分享结果
  shareResult() {
    wx.showShareMenu({
      withShareTicket: true
    })
  },

  // 保存报告
  saveReport() {
    wx.showActionSheet({
      itemList: ['保存到相册', '生成PDF报告', '发送给老师'],
      success: (res) => {
        switch (res.tapIndex) {
        case 0:
          this.saveToAlbum()
          break
        case 1:
          this.generatePDF()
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
    wx.showToast({
      title: '功能开发中',
      icon: 'none'
    })
  },

  // 生成PDF报告
  generatePDF() {
    wx.showToast({
      title: '功能开发中',
      icon: 'none'
    })
  },

  // 发送给老师
  sendToTeacher() {
    wx.navigateTo({
      url: '/pages/communication/index?type=send&content=assessment'
    })
  },

  // 重新测试
  startNewTest() {
    this.setData({
      currentStep: 'select',
      selectedType: null,
      currentQuestion: 1,
      totalQuestions: 0,
      remainingTime: '',
      currentQuestionData: null,
      selectedAnswer: null,
      assessmentResult: null,
      answers: []
    })
  },

  // 分享功能
  onShareAppMessage() {
    return {
      title: '我刚完成了围棋水平评测',
      path: '/pages/level-assessment/index',
      imageUrl: '/images/assessment-share.jpg'
    }
  }
})
