// components/go-board/index.js
Component({
  properties: {
    // 棋盘大小 (9, 13, 19)
    boardSize: {
      type: Number,
      value: 19
    },
    // 是否可以下棋
    interactive: {
      type: Boolean,
      value: true
    },
    // 是否显示坐标
    showCoordinates: {
      type: Boolean,
      value: true
    },
    // 是否显示控制按钮
    showControls: {
      type: Boolean,
      value: true
    },
    // 是否显示游戏信息
    showGameInfo: {
      type: Boolean,
      value: true
    },
    // 是否显示着法记录
    showMoveHistory: {
      type: Boolean,
      value: false
    },
    // 初始棋局状态
    initialPosition: {
      type: String,
      value: ''
    },
    // 游戏模式 ('play', 'review', 'edit')
    mode: {
      type: String,
      value: 'play'
    }
  },

  data: {
    // 棋盘状态 (0: 空, 1: 黑棋, 2: 白棋)
    boardState: [],
    // 当前玩家 ('black', 'white')
    currentPlayer: 'black',
    // 手数
    moveCount: 0,
    // 着法历史
    moveHistory: [],
    // 当前着法索引
    currentMoveIndex: -1,
    // 提子数统计
    capturedStones: {
      black: 0,
      white: 0
    },
    // 坐标标识
    horizontalCoords: [],
    verticalCoords: [],
    // 画布上下文
    ctx: null,
    // 棋盘尺寸信息
    boardInfo: {
      size: 0,
      cellSize: 0,
      margin: 0,
      stoneRadius: 0
    },
    // 是否可以悔棋/重做
    canUndo: false,
    canRedo: false
  },

  lifetimes: {
    attached() {
      this.initBoard()
    },

    ready() {
      this.setupCanvas()
      this.drawBoard()
    }
  },

  methods: {
    // 初始化棋盘
    initBoard() {
      const size = this.data.boardSize

      // 初始化棋盘状态
      const boardState = Array(size).fill(null).map(() => Array(size).fill(0))

      // 生成坐标标识
      const horizontalCoords = Array.from({ length: size }, (_, i) =>
        String.fromCharCode(65 + (i < 8 ? i : i + 1)) // 跳过I
      )
      const verticalCoords = Array.from({ length: size }, (_, i) => size - i)

      this.setData({
        boardState,
        horizontalCoords,
        verticalCoords,
        currentPlayer: 'black',
        moveCount: 0,
        moveHistory: [],
        currentMoveIndex: -1,
        capturedStones: { black: 0, white: 0 }
      })

      // 如果有初始位置，加载它
      if (this.data.initialPosition) {
        this.loadPosition(this.data.initialPosition)
      }
    },

    // 设置画布
    setupCanvas() {
      const query = this.createSelectorQuery()
      query.select('.go-board-canvas').boundingClientRect((rect) => {
        const size = Math.min(rect.width, rect.height)
        const margin = size * 0.08
        const cellSize = (size - 2 * margin) / (this.data.boardSize - 1)
        const stoneRadius = cellSize * 0.45

        this.setData({
          'boardInfo.size': size,
          'boardInfo.cellSize': cellSize,
          'boardInfo.margin': margin,
          'boardInfo.stoneRadius': stoneRadius
        })

        // 获取画布上下文
        const ctx = wx.createCanvasContext('goBoard', this)
        this.setData({ ctx })

        this.drawBoard()
      }).exec()
    },

    // 绘制棋盘
    drawBoard() {
      const { ctx, boardInfo, boardSize, boardState } = this.data
      if (!ctx) return

      const { size, cellSize, margin, stoneRadius } = boardInfo

      // 清空画布
      ctx.clearRect(0, 0, size, size)

      // 绘制背景
      ctx.fillStyle = '#DEB887'
      ctx.fillRect(0, 0, size, size)

      // 绘制网格线
      ctx.strokeStyle = '#000000'
      ctx.lineWidth = 1

      for (let i = 0; i < boardSize; i++) {
        const pos = margin + i * cellSize

        // 横线
        ctx.beginPath()
        ctx.moveTo(margin, pos)
        ctx.lineTo(size - margin, pos)
        ctx.stroke()

        // 竖线
        ctx.beginPath()
        ctx.moveTo(pos, margin)
        ctx.lineTo(pos, size - margin)
        ctx.stroke()
      }

      // 绘制星位
      this.drawStarPoints(ctx, boardInfo)

      // 绘制棋子
      for (let row = 0; row < boardSize; row++) {
        for (let col = 0; col < boardSize; col++) {
          const stone = boardState[row][col]
          if (stone !== 0) {
            this.drawStone(ctx, row, col, stone, boardInfo)
          }
        }
      }

      ctx.draw()
    },

    // 绘制星位
    drawStarPoints(ctx, boardInfo) {
      const { boardSize } = this.data
      const { margin, cellSize } = boardInfo

      let starPoints = []

      if (boardSize === 19) {
        starPoints = [
          [3, 3], [3, 9], [3, 15],
          [9, 3], [9, 9], [9, 15],
          [15, 3], [15, 9], [15, 15]
        ]
      } else if (boardSize === 13) {
        starPoints = [
          [3, 3], [3, 9],
          [6, 6],
          [9, 3], [9, 9]
        ]
      } else if (boardSize === 9) {
        starPoints = [
          [2, 2], [2, 6],
          [4, 4],
          [6, 2], [6, 6]
        ]
      }

      ctx.fillStyle = '#000000'
      starPoints.forEach(([row, col]) => {
        const x = margin + col * cellSize
        const y = margin + row * cellSize

        ctx.beginPath()
        ctx.arc(x, y, 3, 0, 2 * Math.PI)
        ctx.fill()
      })
    },

    // 绘制棋子
    drawStone(ctx, row, col, color, boardInfo) {
      const { margin, cellSize, stoneRadius } = boardInfo
      const x = margin + col * cellSize
      const y = margin + row * cellSize

      // 绘制阴影
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'
      ctx.beginPath()
      ctx.arc(x + 2, y + 2, stoneRadius, 0, 2 * Math.PI)
      ctx.fill()

      // 绘制棋子
      if (color === 1) { // 黑棋
        ctx.fillStyle = '#000000'
      } else { // 白棋
        ctx.fillStyle = '#FFFFFF'
        ctx.strokeStyle = '#000000'
        ctx.lineWidth = 1
      }

      ctx.beginPath()
      ctx.arc(x, y, stoneRadius, 0, 2 * Math.PI)
      ctx.fill()

      if (color === 2) {
        ctx.stroke()
      }
    },

    // 触摸开始
    onTouchStart(e) {
      if (!this.data.interactive || this.data.mode !== 'play') return

      const touch = e.touches[0]
      const position = this.getGridPosition(touch.x, touch.y)

      if (position && this.isValidMove(position.row, position.col)) {
        this.makeMove(position.row, position.col)
      }
    },

    // 触摸移动
    onTouchMove(e) {
      // 可以在这里实现拖拽预览等功能
    },

    // 触摸结束
    onTouchEnd(e) {
      // 触摸结束处理
    },

    // 获取网格位置
    getGridPosition(x, y) {
      const { boardInfo, boardSize } = this.data
      const { margin, cellSize } = boardInfo

      const col = Math.round((x - margin) / cellSize)
      const row = Math.round((y - margin) / cellSize)

      if (row >= 0 && row < boardSize && col >= 0 && col < boardSize) {
        return { row, col }
      }

      return null
    },

    // 检查是否为有效着法
    isValidMove(row, col) {
      const { boardState } = this.data

      // 检查位置是否为空
      if (boardState[row][col] !== 0) {
        return false
      }

      // 这里可以添加更多围棋规则检查
      // 如：打劫、自杀等

      return true
    },

    // 下棋
    makeMove(row, col) {
      const { boardState, currentPlayer, moveCount, moveHistory } = this.data
      const color = currentPlayer === 'black' ? 1 : 2

      // 复制棋盘状态
      const newBoardState = boardState.map(row => [...row])
      newBoardState[row][col] = color

      // 检查提子
      const captured = this.checkCaptures(newBoardState, row, col, color)

      // 记录着法
      const move = {
        row,
        col,
        color: currentPlayer,
        position: this.getPositionString(row, col),
        captured,
        time: new Date().toLocaleTimeString()
      }

      // 更新状态
      const newMoveHistory = moveHistory.slice(0, this.data.currentMoveIndex + 1)
      newMoveHistory.push(move)

      this.setData({
        boardState: newBoardState,
        currentPlayer: currentPlayer === 'black' ? 'white' : 'black',
        moveCount: moveCount + 1,
        moveHistory: newMoveHistory,
        currentMoveIndex: newMoveHistory.length - 1,
        canUndo: true,
        canRedo: false
      })

      // 更新提子数
      if (captured.length > 0) {
        const capturedColor = currentPlayer === 'black' ? 'white' : 'black'
        this.setData({
          [`capturedStones.${capturedColor}`]: this.data.capturedStones[capturedColor] + captured.length
        })
      }

      // 重绘棋盘
      this.drawBoard()

      // 触发事件
      this.triggerEvent('move', {
        move,
        boardState: newBoardState,
        gameState: {
          currentPlayer: this.data.currentPlayer,
          moveCount: this.data.moveCount,
          capturedStones: this.data.capturedStones
        }
      })
    },

    // 检查提子
    checkCaptures(boardState, row, col, color) {
      const captured = []
      const opponentColor = color === 1 ? 2 : 1
      const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]]

      // 检查四个方向的对手棋子群
      directions.forEach(([dr, dc]) => {
        const newRow = row + dr
        const newCol = col + dc

        if (this.isInBounds(newRow, newCol) && boardState[newRow][newCol] === opponentColor) {
          const group = this.getGroup(boardState, newRow, newCol, opponentColor)
          if (!this.hasLiberty(boardState, group)) {
            // 这个群没有气，被提掉
            group.forEach(([r, c]) => {
              boardState[r][c] = 0
              captured.push([r, c])
            })
          }
        }
      })

      return captured
    },

    // 获取连通的棋子群
    getGroup(boardState, row, col, color) {
      const group = []
      const visited = new Set()
      const stack = [[row, col]]

      while (stack.length > 0) {
        const [r, c] = stack.pop()
        const key = `${r},${c}`

        if (visited.has(key)) continue
        visited.add(key)

        if (this.isInBounds(r, c) && boardState[r][c] === color) {
          group.push([r, c])

          // 添加相邻位置
          const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]]
          directions.forEach(([dr, dc]) => {
            stack.push([r + dr, c + dc])
          })
        }
      }

      return group
    },

    // 检查棋子群是否有气
    hasLiberty(boardState, group) {
      const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]]

      for (const [row, col] of group) {
        for (const [dr, dc] of directions) {
          const newRow = row + dr
          const newCol = col + dc

          if (this.isInBounds(newRow, newCol) && boardState[newRow][newCol] === 0) {
            return true // 找到气
          }
        }
      }

      return false // 没有气
    },

    // 检查坐标是否在棋盘内
    isInBounds(row, col) {
      return row >= 0 && row < this.data.boardSize && col >= 0 && col < this.data.boardSize
    },

    // 获取位置字符串表示
    getPositionString(row, col) {
      const { horizontalCoords, verticalCoords } = this.data
      return horizontalCoords[col] + verticalCoords[row]
    },

    // 悔棋
    undoMove() {
      if (!this.data.canUndo || this.data.currentMoveIndex < 0) return

      this.setData({
        currentMoveIndex: this.data.currentMoveIndex - 1,
        canRedo: true
      })

      this.restoreToMove(this.data.currentMoveIndex)
    },

    // 重做
    redoMove() {
      if (!this.data.canRedo || this.data.currentMoveIndex >= this.data.moveHistory.length - 1) return

      this.setData({
        currentMoveIndex: this.data.currentMoveIndex + 1,
        canUndo: true
      })

      this.restoreToMove(this.data.currentMoveIndex)
    },

    // 恢复到指定着法
    restoreToMove(moveIndex) {
      // 重新构建棋盘状态
      const boardState = Array(this.data.boardSize).fill(null).map(() => Array(this.data.boardSize).fill(0))
      let currentPlayer = 'black'
      const capturedStones = { black: 0, white: 0 }

      for (let i = 0; i <= moveIndex; i++) {
        const move = this.data.moveHistory[i]
        const color = move.color === 'black' ? 1 : 2
        boardState[move.row][move.col] = color

        // 处理提子
        if (move.captured && move.captured.length > 0) {
          const capturedColor = move.color === 'black' ? 'white' : 'black'
          capturedStones[capturedColor] += move.captured.length
        }

        currentPlayer = move.color === 'black' ? 'white' : 'black'
      }

      this.setData({
        boardState,
        currentPlayer,
        moveCount: moveIndex + 1,
        capturedStones,
        canUndo: moveIndex >= 0,
        canRedo: moveIndex < this.data.moveHistory.length - 1
      })

      this.drawBoard()
    },

    // 弃权
    passMove() {
      const { currentPlayer, moveCount, moveHistory } = this.data

      const move = {
        row: -1,
        col: -1,
        color: currentPlayer,
        position: 'Pass',
        captured: [],
        time: new Date().toLocaleTimeString()
      }

      const newMoveHistory = [...moveHistory, move]

      this.setData({
        currentPlayer: currentPlayer === 'black' ? 'white' : 'black',
        moveCount: moveCount + 1,
        moveHistory: newMoveHistory,
        currentMoveIndex: newMoveHistory.length - 1,
        canUndo: true,
        canRedo: false
      })

      this.triggerEvent('pass', { move })
    },

    // 重置棋盘
    resetBoard() {
      wx.showModal({
        title: '确认重置',
        content: '确定要重置棋盘吗？所有着法将被清除。',
        success: (res) => {
          if (res.confirm) {
            this.initBoard()
            this.drawBoard()
            this.triggerEvent('reset')
          }
        }
      })
    },

    // 保存对局
    saveGame() {
      const gameData = {
        boardSize: this.data.boardSize,
        moveHistory: this.data.moveHistory,
        currentMoveIndex: this.data.currentMoveIndex,
        capturedStones: this.data.capturedStones,
        timestamp: Date.now()
      }

      this.triggerEvent('save', { gameData })
    },

    // 加载对局
    loadGame() {
      this.triggerEvent('load')
    },

    // 跳转到指定着法
    gotoMove(e) {
      const index = e.currentTarget.dataset.index
      this.setData({ currentMoveIndex: index })
      this.restoreToMove(index)
    },

    // 加载棋局位置
    loadPosition(positionString) {
      // 这里可以实现SGF格式或其他格式的棋局加载
      console.log('加载棋局位置:', positionString)
    },

    // 获取当前棋局状态
    getGameState() {
      return {
        boardState: this.data.boardState,
        currentPlayer: this.data.currentPlayer,
        moveCount: this.data.moveCount,
        moveHistory: this.data.moveHistory,
        capturedStones: this.data.capturedStones
      }
    }
  }
})
