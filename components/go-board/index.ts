// 围棋棋盘组件
import { BoardPosition } from '../../types/practice'

interface GoBoardComponentData {
  selectedPosition: { x: number; y: number } | null
  cellSize: number
  boardWidth: number
  boardHeight: number
}

Component({
  properties: {
    // 棋盘数据
    boardData: {
      type: Array,
      value: []
    },
    // 棋盘大小
    boardSize: {
      type: Number,
      value: 19
    },
    // 是否可交互
    interactive: {
      type: Boolean,
      value: true
    },
    // 是否显示坐标
    showCoordinates: {
      type: Boolean,
      value: false
    },
    // 是否高亮最后一手
    highlightLastMove: {
      type: Boolean,
      value: false
    }
  },

  data: {
    selectedPosition: null,
    cellSize: 0,
    boardWidth: 0,
    boardHeight: 0
  } as GoBoardComponentData,

  lifetimes: {
    attached() {
      this.initializeBoard()
    },

    ready() {
      this.calculateBoardSize()
    }
  },

  observers: {
    'boardData, boardSize': function() {
      this.initializeBoard()
      this.updateConfidenceText()
    }
  },

  methods: {
    /**
     * 初始化棋盘
     */
    initializeBoard() {
      const { boardSize } = this.properties

      // 如果没有传入棋盘数据，创建空棋盘
      if (!this.properties.boardData || this.properties.boardData.length === 0) {
        const emptyBoard = this.createEmptyBoard(boardSize)
        this.setData({ boardData: emptyBoard })
      }
    },

    /**
     * 创建空棋盘
     */
    createEmptyBoard(size: number): BoardPosition[][] {
      const board: BoardPosition[][] = []

      for (let y = 0; y < size; y++) {
        board[y] = []
        for (let x = 0; x < size; x++) {
          board[y][x] = {
            x,
            y,
            state: 'empty'
          }
        }
      }

      return board
    },

    /**
     * 计算棋盘尺寸
     */
    calculateBoardSize() {
      const query = this.createSelectorQuery()
      query.select('.board-container').boundingClientRect((rect: any) => {
        if (rect) {
          const containerWidth = rect.width
          const containerHeight = rect.height
          const size = Math.min(containerWidth, containerHeight) - 40 // 留出边距

          const cellSize = size / (this.properties.boardSize + 1)

          this.setData({
            cellSize,
            boardWidth: size,
            boardHeight: size
          })
        }
      }).exec()
    },

    /**
     * 棋盘点击事件
     */
    onBoardTap(e: any) {
      if (!this.properties.interactive) return

      const { clientX, clientY } = e.detail
      const position = this.getPositionFromCoordinates(clientX, clientY)

      if (position) {
        this.setData({ selectedPosition: position })

        // 触发父组件事件
        this.triggerEvent('boardtap', {
          x: position.x,
          y: position.y,
          position
        })
      }
    },

    /**
     * 从坐标获取棋盘位置
     */
    getPositionFromCoordinates(clientX: number, clientY: number): { x: number; y: number } | null {
      const query = this.createSelectorQuery()

      return new Promise((resolve) => {
        query.select('.board-grid').boundingClientRect((rect: any) => {
          if (!rect) {
            resolve(null)
            return
          }

          const { left, top } = rect
          const { cellSize } = this.data

          const relativeX = clientX - left
          const relativeY = clientY - top

          const x = Math.round((relativeX - cellSize / 2) / cellSize)
          const y = Math.round((relativeY - cellSize / 2) / cellSize)

          // 检查是否在棋盘范围内
          if (x >= 0 && x < this.properties.boardSize && y >= 0 && y < this.properties.boardSize) {
            resolve({ x, y })
          } else {
            resolve(null)
          }
        }).exec()
      }) as any
    },

    /**
     * 获取星位坐标
     */
    getStarPoints(): { x: number; y: number }[] {
      const { boardSize } = this.properties
      const starPoints: { x: number; y: number }[] = []

      if (boardSize === 19) {
        // 19路棋盘的星位
        const positions = [3, 9, 15]
        positions.forEach(x => {
          positions.forEach(y => {
            starPoints.push({ x, y })
          })
        })
      } else if (boardSize === 13) {
        // 13路棋盘的星位
        const positions = [3, 6, 9]
        positions.forEach(x => {
          positions.forEach(y => {
            starPoints.push({ x, y })
          })
        })
      } else if (boardSize === 9) {
        // 9路棋盘的星位
        starPoints.push({ x: 4, y: 4 })
        starPoints.push({ x: 2, y: 2 })
        starPoints.push({ x: 6, y: 2 })
        starPoints.push({ x: 2, y: 6 })
        starPoints.push({ x: 6, y: 6 })
      }

      return starPoints
    },

    /**
     * 检查是否为星位
     */
    isStarPoint(x: number, y: number): boolean {
      const starPoints = this.getStarPoints()
      return starPoints.some(point => point.x === x && point.y === y)
    },

    /**
     * 获取坐标标签
     */
    getCoordinateLabel(index: number, isVertical: boolean): string {
      if (isVertical) {
        return (this.properties.boardSize - index).toString()
      } else {
        return String.fromCharCode(65 + index) // A, B, C, ...
      }
    },

    /**
     * 获取棋子样式
     */
    getStoneStyle(position: BoardPosition): string {
      const { cellSize } = this.data
      const stoneSize = cellSize * 0.9

      let style = `width: ${stoneSize}px; height: ${stoneSize}px; `
      style += `left: ${position.x * cellSize + cellSize / 2 - stoneSize / 2}px; `
      style += `top: ${position.y * cellSize + cellSize / 2 - stoneSize / 2}px; `

      return style
    },

    /**
     * 获取网格线样式
     */
    getGridLineStyle(): string {
      const { cellSize, boardSize } = this.data
      const { boardSize: size } = this.properties

      return `
        background-size: ${cellSize}px ${cellSize}px;
        width: ${(size - 1) * cellSize}px;
        height: ${(size - 1) * cellSize}px;
        margin: ${cellSize / 2}px;
      `
    },

    /**
     * 获取星位样式
     */
    getStarPointStyle(x: number, y: number): string {
      const { cellSize } = this.data
      const starSize = cellSize * 0.15

      let style = `width: ${starSize}px; height: ${starSize}px; `
      style += `left: ${x * cellSize + cellSize / 2 - starSize / 2}px; `
      style += `top: ${y * cellSize + cellSize / 2 - starSize / 2}px; `

      return style
    },

    /**
     * 更新置信度文本
     */
    updateConfidenceText() {
      const { boardData } = this.properties
      if (!boardData || !Array.isArray(boardData)) return

      const updatedBoardData = boardData.map((row: any) => 
        row.map((position: any) => ({
          ...position,
          confidenceText: position.confidence ? `${Math.round(position.confidence * 100)}%` : ''
        }))
      )

      this.setData({ boardData: updatedBoardData })
    }
  }
})
