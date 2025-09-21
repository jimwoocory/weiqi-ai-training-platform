// 棋盘工具函数
// 类型定义直接在文件中声明
interface Stone {
  x: number;
  y: number;
  color: 'black' | 'white';
  confidence?: number;
}

interface BoardPosition {
  x: number;
  y: number;
  isEmpty: boolean;
  stone?: Stone;
  state: 'empty' | 'black' | 'white';
}

export class BoardUtils {
  /**
   * 创建空棋盘
   */
  static createEmptyBoard(size: number = 19): BoardPosition[] {
    const board: BoardPosition[] = []
    for (let x = 0; x < size; x++) {
      for (let y = 0; y < size; y++) {
        board.push({
          x,
          y,
          isEmpty: true,
          state: 'empty'
        })
      }
    }
    return board
  }

  /**
   * 获取指定位置的棋子状态
   */
  static getPositionState(board: BoardPosition[], x: number, y: number): 'empty' | 'black' | 'white' | null {
    const position = board.find(pos => pos.x === x && pos.y === y)
    return position ? position.state : null
  }

  /**
   * 设置指定位置的棋子状态
   */
  static setPositionState(board: BoardPosition[], x: number, y: number, state: 'empty' | 'black' | 'white'): BoardPosition[] {
    return board.map(pos => {
      if (pos.x === x && pos.y === y) {
        return { ...pos, state }
      }
      return pos
    })
  }

  /**
   * 检查位置是否在棋盘范围内
   */
  static isValidPosition(x: number, y: number, size: number = 19): boolean {
    return x >= 0 && x < size && y >= 0 && y < size
  }

  /**
   * 获取相邻位置
   */
  static getAdjacentPositions(x: number, y: number, size: number = 19): Array<{x: number, y: number}> {
    const adjacent = [
      { x: x - 1, y },
      { x: x + 1, y },
      { x, y: y - 1 },
      { x, y: y + 1 }
    ]

    return adjacent.filter(pos => this.isValidPosition(pos.x, pos.y, size))
  }

  /**
   * 检查是否为星位
   */
  static isStarPoint(x: number, y: number, size: number = 19): boolean {
    if (size === 19) {
      const starPoints = [
        [3, 3], [9, 3], [15, 3],
        [3, 9], [9, 9], [15, 9],
        [3, 15], [9, 15], [15, 15]
      ]
      return starPoints.some(([sx, sy]) => sx === x && sy === y)
    } else if (size === 13) {
      const starPoints = [
        [3, 3], [9, 3],
        [6, 6],
        [3, 9], [9, 9]
      ]
      return starPoints.some(([sx, sy]) => sx === x && sy === y)
    } else if (size === 9) {
      const starPoints = [
        [2, 2], [6, 2],
        [4, 4],
        [2, 6], [6, 6]
      ]
      return starPoints.some(([sx, sy]) => sx === x && sy === y)
    }

    return false
  }

  /**
   * 计算棋盘上的棋子数量
   */
  static countStones(board: BoardPosition[]): { black: number, white: number, empty: number } {
    const count = { black: 0, white: 0, empty: 0 }

    board.forEach(pos => {
      count[pos.state]++
    })

    return count
  }

  /**
   * 检查游戏是否结束（简单判断：连续pass或棋盘满）
   */
  static isGameEnd(board: BoardPosition[]): boolean {
    const count = this.countStones(board)
    return count.empty === 0
  }

  /**
   * 将坐标转换为棋谱记号
   */
  static coordToNotation(x: number, y: number): string {
    const letters = 'ABCDEFGHJKLMNOPQRST' // 注意：跳过I
    const numbers = '19876543210987654321'.split('').reverse()

    if (x < 0 || x >= 19 || y < 0 || y >= 19) {
      return ''
    }

    return letters[x] + (19 - y).toString()
  }

  /**
   * 将棋谱记号转换为坐标
   */
  static notationToCoord(notation: string): { x: number, y: number } | null {
    if (notation.length < 2) return null

    const letters = 'ABCDEFGHJKLMNOPQRST'
    const letter = notation[0].toUpperCase()
    const number = parseInt(notation.slice(1))

    const x = letters.indexOf(letter)
    const y = 19 - number

    if (x === -1 || isNaN(number) || y < 0 || y >= 19) {
      return null
    }

    return { x, y }
  }

  /**
   * 复制棋盘状态
   */
  static cloneBoard(board: BoardPosition[]): BoardPosition[] {
    return board.map(pos => ({ ...pos }))
  }

  /**
   * 比较两个棋盘状态是否相同
   */
  static compareBoardStates(board1: BoardPosition[], board2: BoardPosition[]): boolean {
    if (board1.length !== board2.length) return false

    for (let i = 0; i < board1.length; i++) {
      const pos1 = board1[i]
      const pos2 = board2[i]

      if (pos1.x !== pos2.x || pos1.y !== pos2.y || pos1.state !== pos2.state) {
        return false
      }
    }

    return true
  }

  /**
   * 获取棋盘的哈希值（用于快速比较）
   */
  static getBoardHash(board: BoardPosition[]): string {
    return board
      .map(pos => `${pos.x},${pos.y},${pos.state}`)
      .join('|')
  }
}
