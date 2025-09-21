import { Position, BoardSize, StoneColor } from '../types/index'

// 日期格式化
export const formatDate = (date: Date | string | number, format: string = 'YYYY-MM-DD HH:mm:ss'): string => {
  const d = new Date(date)

  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  const seconds = String(d.getSeconds()).padStart(2, '0')

  return format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds)
}

// 相对时间格式化
export const formatRelativeTime = (date: Date | string | number): string => {
  const now = new Date()
  const target = new Date(date)
  const diff = now.getTime() - target.getTime()

  const minute = 60 * 1000
  const hour = 60 * minute
  const day = 24 * hour
  const week = 7 * day
  const month = 30 * day
  const year = 365 * day

  if (diff < minute) {
    return '刚刚'
  } else if (diff < hour) {
    return `${Math.floor(diff / minute)}分钟前`
  } else if (diff < day) {
    return `${Math.floor(diff / hour)}小时前`
  } else if (diff < week) {
    return `${Math.floor(diff / day)}天前`
  } else if (diff < month) {
    return `${Math.floor(diff / week)}周前`
  } else if (diff < year) {
    return `${Math.floor(diff / month)}个月前`
  } else {
    return `${Math.floor(diff / year)}年前`
  }
}

// 文件大小格式化
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'

  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`
}

// 数字格式化
export const formatNumber = (num: number, precision: number = 0): string => {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(precision)}M`
  } else if (num >= 1000) {
    return `${(num / 1000).toFixed(precision)}K`
  }
  return num.toFixed(precision)
}

// 防抖函数
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: number | null = null

  return (...args: Parameters<T>) => {
    if (timeout !== null) {
      clearTimeout(timeout)
    }
    timeout = setTimeout(() => func(...args), wait)
  }
}

// 节流函数
export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean = false

  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

// 深拷贝
export const deepClone = <T>(obj: T): T => {
  if (obj === null || typeof obj !== 'object') {
    return obj
  }

  if (obj instanceof Date) {
    return new Date(obj.getTime()) as unknown as T
  }

  if (obj instanceof Array) {
    return obj.map(item => deepClone(item)) as unknown as T
  }

  if (typeof obj === 'object') {
    const cloned = {} as T
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        cloned[key] = deepClone(obj[key])
      }
    }
    return cloned
  }

  return obj
}

// 生成唯一ID
export const generateId = (prefix: string = ''): string => {
  const timestamp = Date.now().toString(36)
  const random = Math.random().toString(36).substr(2, 9)
  return `${prefix}${timestamp}${random}`
}

// 围棋坐标转换
export const positionToSgf = (position: Position, boardSize: BoardSize): string => {
  const letters = 'abcdefghijklmnopqrs'
  const x = letters[position.x]
  const y = letters[boardSize - 1 - position.y]
  return `${x}${y}`
}

export const sgfToPosition = (sgf: string, boardSize: BoardSize): Position => {
  const letters = 'abcdefghijklmnopqrs'
  const x = letters.indexOf(sgf[0])
  const y = boardSize - 1 - letters.indexOf(sgf[1])
  return { x, y }
}

// 围棋坐标转换为显示格式
export const positionToDisplay = (position: Position, boardSize: BoardSize): string => {
  const letters = 'ABCDEFGHJKLMNOPQRST' // 注意跳过I
  const x = letters[position.x]
  const y = boardSize - position.y
  return `${x}${y}`
}

// 计算两点距离
export const getDistance = (pos1: Position, pos2: Position): number => {
  return Math.sqrt(Math.pow(pos1.x - pos2.x, 2) + Math.pow(pos1.y - pos2.y, 2))
}

// 检查位置是否在棋盘内
export const isValidPosition = (position: Position, boardSize: BoardSize): boolean => {
  return position.x >= 0 && position.x < boardSize &&
         position.y >= 0 && position.y < boardSize
}

// 获取相邻位置
export const getAdjacentPositions = (position: Position, boardSize: BoardSize): Position[] => {
  const directions = [
    { x: 0, y: -1 }, // 上
    { x: 1, y: 0 },  // 右
    { x: 0, y: 1 },  // 下
    { x: -1, y: 0 }  // 左
  ]

  return directions
    .map(dir => ({ x: position.x + dir.x, y: position.y + dir.y }))
    .filter(pos => isValidPosition(pos, boardSize))
}

// 颜色工具
export const getOppositeColor = (color: StoneColor): StoneColor => {
  if (color === 'black') return 'white'
  if (color === 'white') return 'black'
  return 'empty'
}

// 存储工具
export const storage = {
  set<T>(key: string, value: T): void {
    try {
      wx.setStorageSync(key, JSON.stringify(value))
    } catch (error) {
      console.error('存储失败:', error)
    }
  },

  get<T>(key: string, defaultValue?: T): T | undefined {
    try {
      const value = wx.getStorageSync(key)
      return value ? JSON.parse(value) : defaultValue
    } catch (error) {
      console.error('读取存储失败:', error)
      return defaultValue
    }
  },

  remove(key: string): void {
    try {
      wx.removeStorageSync(key)
    } catch (error) {
      console.error('删除存储失败:', error)
    }
  },

  clear(): void {
    try {
      wx.clearStorageSync()
    } catch (error) {
      console.error('清空存储失败:', error)
    }
  }
}

// 图片工具
export const imageUtils = {
  // 压缩图片
  compressImage(src: string, quality: number = 0.8): Promise<string> {
    return new Promise((resolve, reject) => {
      wx.compressImage({
        src,
        quality: Math.max(0, Math.min(1, quality)),
        success: (res) => resolve(res.tempFilePath),
        fail: reject
      })
    })
  },

  // 获取图片信息
  getImageInfo(src: string): Promise<WechatMiniprogram.GetImageInfoSuccessCallbackResult> {
    return new Promise((resolve, reject) => {
      wx.getImageInfo({
        src,
        success: resolve,
        fail: reject
      })
    })
  },

  // 选择图片
  chooseImage(count: number = 1, sourceType: ('album' | 'camera')[] = ['album', 'camera']): Promise<string[]> {
    return new Promise((resolve, reject) => {
      wx.chooseImage({
        count,
        sourceType,
        success: (res) => resolve(res.tempFilePaths),
        fail: reject
      })
    })
  }
}

// 权限工具
export const permissionUtils = {
  // 检查相机权限
  async checkCameraPermission(): Promise<boolean> {
    return new Promise((resolve) => {
      wx.getSetting({
        success: (res) => {
          if (res.authSetting['scope.camera'] === false) {
            resolve(false)
          } else {
            resolve(true)
          }
        },
        fail: () => resolve(false)
      })
    })
  },

  // 请求相机权限
  async requestCameraPermission(): Promise<boolean> {
    return new Promise((resolve) => {
      wx.authorize({
        scope: 'scope.camera',
        success: () => resolve(true),
        fail: () => {
          wx.showModal({
            title: '权限申请',
            content: '需要相机权限来拍照识别棋盘，请在设置中开启',
            confirmText: '去设置',
            success: (res) => {
              if (res.confirm) {
                wx.openSetting()
              }
              resolve(false)
            }
          })
        }
      })
    })
  }
}

// 网络工具
export const networkUtils = {
  // 检查网络状态
  async getNetworkType(): Promise<string> {
    return new Promise((resolve) => {
      wx.getNetworkType({
        success: (res) => resolve(res.networkType),
        fail: () => resolve('unknown')
      })
    })
  },

  // 检查是否在线
  async isOnline(): Promise<boolean> {
    const networkType = await this.getNetworkType()
    return networkType !== 'none'
  }
}

// 导出所有工具函数
export default {
  formatDate,
  formatRelativeTime,
  formatFileSize,
  formatNumber,
  debounce,
  throttle,
  deepClone,
  generateId,
  positionToSgf,
  sgfToPosition,
  positionToDisplay,
  getDistance,
  isValidPosition,
  getAdjacentPositions,
  getOppositeColor,
  storage,
  imageUtils,
  permissionUtils,
  networkUtils
}
