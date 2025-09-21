// 图像处理工具类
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

interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export class ImageProcessor {
  /**
   * 处理棋盘图像，识别棋子位置
   */
  static async processBoardImage(imagePath: string): Promise<BoardPosition[]> {
    try {
      // 这里应该调用实际的图像识别API
      // 目前返回模拟数据
      return this.mockBoardRecognition()
    } catch (error) {
      console.error('图像处理失败:', error)
      throw new Error('图像识别失败，请重试')
    }
  }

  /**
   * 模拟棋盘识别结果
   */
  private static mockBoardRecognition(): BoardPosition[] {
    const positions: BoardPosition[] = []

    // 初始化19x19空棋盘
    for (let x = 0; x < 19; x++) {
      for (let y = 0; y < 19; y++) {
        positions.push({
          x,
          y,
          isEmpty: true,
          state: 'empty'
        })
      }
    }

    // 添加一些模拟的棋子
    const mockStones = [
      { x: 3, y: 3, state: 'black' as const },
      { x: 15, y: 3, state: 'black' as const },
      { x: 3, y: 15, state: 'black' as const },
      { x: 15, y: 15, state: 'black' as const },
      { x: 9, y: 9, state: 'black' as const },
      { x: 4, y: 4, state: 'white' as const },
      { x: 14, y: 4, state: 'white' as const },
      { x: 4, y: 14, state: 'white' as const },
      { x: 14, y: 14, state: 'white' as const }
    ]

    mockStones.forEach(stone => {
      const index = stone.x * 19 + stone.y
      if (positions[index]) {
        positions[index].state = stone.state
      }
    })

    return positions
  }

  /**
   * 压缩图像
   */
  static async compressImage(imagePath: string, quality: number = 0.8): Promise<string> {
    return new Promise((resolve, reject) => {
      wx.compressImage({
        src: imagePath,
        quality: Math.floor(quality * 100),
        success: (res) => {
          resolve(res.tempFilePath)
        },
        fail: (error) => {
          reject(error)
        }
      })
    })
  }

  /**
   * 获取图像信息
   */
  static async getImageInfo(imagePath: string): Promise<WechatMiniprogram.GetImageInfoSuccessCallbackResult> {
    return new Promise((resolve, reject) => {
      wx.getImageInfo({
        src: imagePath,
        success: resolve,
        fail: reject
      })
    })
  }

  /**
   * 验证图像是否为有效的棋盘图像
   */
  static async validateBoardImage(imagePath: string): Promise<boolean> {
    try {
      const imageInfo = await this.getImageInfo(imagePath)

      // 检查图像尺寸比例
      const aspectRatio = imageInfo.width / imageInfo.height
      if (aspectRatio < 0.8 || aspectRatio > 1.2) {
        return false
      }

      // 检查图像大小
      if (imageInfo.width < 300 || imageInfo.height < 300) {
        return false
      }

      return true
    } catch (error) {
      console.error('图像验证失败:', error)
      return false
    }
  }

  /**
   * 调用后端AI分析接口
   */
  static async analyzeBoard(boardPositions: BoardPosition[]): Promise<APIResponse> {
    try {
      // 这里应该调用实际的AI分析API
      // 目前返回模拟数据
      return {
        success: true,
        data: {
          score: Math.floor(Math.random() * 100) - 50, // -50 到 +50 的随机分数
          bestMove: {
            x: Math.floor(Math.random() * 19),
            y: Math.floor(Math.random() * 19)
          },
          analysis: '当前局面黑棋略有优势，建议在右上角进行攻击。',
          confidence: 0.85 + Math.random() * 0.15 // 85%-100%的置信度
        }
      }
    } catch (error) {
      console.error('AI分析失败:', error)
      return {
        success: false,
        message: 'AI分析服务暂时不可用，请稍后重试'
      }
    }
  }

  /**
   * 将棋盘位置转换为SGF格式
   */
  static boardToSGF(boardPositions: BoardPosition[]): string {
    let sgf = '(;FF[4]GM[1]SZ[19]'

    const blackStones: string[] = []
    const whiteStones: string[] = []

    boardPositions.forEach(pos => {
      if (pos.state !== 'empty') {
        const coord = this.positionToSGFCoord(pos.x, pos.y)
        if (pos.state === 'black') {
          blackStones.push(coord)
        } else {
          whiteStones.push(coord)
        }
      }
    })

    if (blackStones.length > 0) {
      sgf += `AB[${blackStones.join('][')}]`
    }
    if (whiteStones.length > 0) {
      sgf += `AW[${whiteStones.join('][')}]`
    }

    sgf += ')'
    return sgf
  }

  /**
   * 将坐标转换为SGF格式
   */
  private static positionToSGFCoord(x: number, y: number): string {
    const letters = 'abcdefghijklmnopqrs'
    return letters[x] + letters[y]
  }
}
