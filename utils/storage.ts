// 本地存储工具类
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
}

interface AnalysisResult {
  stones: Stone[];
  boardState: BoardPosition[][];
  confidence: number;
  processingTime: number;
  timestamp: number;
}

interface EvaluationHistory {
  id: string;
  timestamp: number;
  score: number;
  analysis: AnalysisResult;
  notes?: string;
  date: string;
  results: AnalysisResult[];
  totalAnalyses: number;
}

interface UserSettings {
  autoSave: boolean;
  analysisMode: 'basic' | 'advanced';
  theme: 'light' | 'dark';
  notifications: boolean;
  boardSize: number;
  language: string;
  soundEnabled: boolean;
}

export class StorageManager {
  private static readonly KEYS = {
    ANALYSIS_HISTORY: 'analysis_history',
    USER_SETTINGS: 'user_settings',
    EVALUATION_CACHE: 'evaluation_cache',
    APP_CONFIG: 'app_config'
  }

  /**
   * 保存分析结果
   */
  static async saveAnalysisResult(result: AnalysisResult): Promise<void> {
    try {
      const history = await this.getAnalysisHistory()
      const today = new Date().toISOString().split('T')[0]

      let todayHistory = history.find(h => h.date === today)
      if (!todayHistory) {
        todayHistory = {
          id: this.generateId(),
          timestamp: Date.now(),
          score: 0,
          analysis: {
            stones: [],
            boardState: [],
            confidence: 0,
            processingTime: 0,
            timestamp: Date.now()
          },
          notes: '',
          date: today,
          results: [],
          totalAnalyses: 0
        }
        history.push(todayHistory)
      }

      todayHistory.results.push(result)
      todayHistory.totalAnalyses++

      // 只保留最近30天的记录
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
      const filteredHistory = history.filter(h => new Date(h.date) >= thirtyDaysAgo)

      wx.setStorageSync(this.KEYS.ANALYSIS_HISTORY, filteredHistory)
    } catch (error) {
      console.error('保存分析结果失败:', error)
      throw error
    }
  }

  /**
   * 获取分析历史
   */
  static async getAnalysisHistory(): Promise<EvaluationHistory[]> {
    try {
      const history = wx.getStorageSync(this.KEYS.ANALYSIS_HISTORY)
      return Array.isArray(history) ? history : []
    } catch (error) {
      console.error('获取分析历史失败:', error)
      return []
    }
  }

  /**
   * 获取今日分析次数
   */
  static async getTodayAnalysisCount(): Promise<number> {
    try {
      const history = await this.getAnalysisHistory()
      const today = new Date().toISOString().split('T')[0]
      const todayHistory = history.find(h => h.date === today)
      return todayHistory ? todayHistory.totalAnalyses : 0
    } catch (error) {
      console.error('获取今日分析次数失败:', error)
      return 0
    }
  }

  /**
   * 删除分析结果
   */
  static async deleteAnalysisResult(resultId: string): Promise<void> {
    try {
      const history = await this.getAnalysisHistory()

      history.forEach(dayHistory => {
        dayHistory.results = dayHistory.results.filter(result => (result as any).id !== resultId)
        dayHistory.totalAnalyses = dayHistory.results.length
      })

      // 移除空的日期记录
      const filteredHistory = history.filter(h => h.results.length > 0)

      wx.setStorageSync(this.KEYS.ANALYSIS_HISTORY, filteredHistory)
    } catch (error) {
      console.error('删除分析结果失败:', error)
      throw error
    }
  }

  /**
   * 保存用户设置
   */
  static async saveUserSettings(settings: UserSettings): Promise<void> {
    try {
      wx.setStorageSync(this.KEYS.USER_SETTINGS, settings)
    } catch (error) {
      console.error('保存用户设置失败:', error)
      throw error
    }
  }

  /**
   * 获取用户设置
   */
  static async getUserSettings(): Promise<UserSettings> {
    try {
      const settings = wx.getStorageSync(this.KEYS.USER_SETTINGS)
      return settings || this.getDefaultSettings()
    } catch (error) {
      console.error('获取用户设置失败:', error)
      return this.getDefaultSettings()
    }
  }

  /**
   * 获取默认设置
   */
  private static getDefaultSettings(): UserSettings {
    return {
      boardSize: 19,
      theme: 'light',
      language: 'zh',
      autoSave: true,
      soundEnabled: true,
      analysisMode: 'basic',
      notifications: true
    }
  }

  /**
   * 缓存评估结果
   */
  static async cacheEvaluation(key: string, data: any, expireTime: number = 3600000): Promise<void> {
    try {
      const cacheData = {
        data,
        timestamp: Date.now(),
        expireTime
      }

      const cache = wx.getStorageSync(this.KEYS.EVALUATION_CACHE) || {}
      cache[key] = cacheData

      wx.setStorageSync(this.KEYS.EVALUATION_CACHE, cache)
    } catch (error) {
      console.error('缓存评估结果失败:', error)
    }
  }

  /**
   * 获取缓存的评估结果
   */
  static async getCachedEvaluation(key: string): Promise<any | null> {
    try {
      const cache = wx.getStorageSync(this.KEYS.EVALUATION_CACHE) || {}
      const cacheData = cache[key]

      if (!cacheData) return null

      const now = Date.now()
      if (now - cacheData.timestamp > cacheData.expireTime) {
        // 缓存已过期，删除
        delete cache[key]
        wx.setStorageSync(this.KEYS.EVALUATION_CACHE, cache)
        return null
      }

      return cacheData.data
    } catch (error) {
      console.error('获取缓存评估结果失败:', error)
      return null
    }
  }

  /**
   * 清理过期缓存
   */
  static async cleanExpiredCache(): Promise<void> {
    try {
      const cache = wx.getStorageSync(this.KEYS.EVALUATION_CACHE) || {}
      const now = Date.now()

      Object.keys(cache).forEach(key => {
        const cacheData = cache[key]
        if (now - cacheData.timestamp > cacheData.expireTime) {
          delete cache[key]
        }
      })

      wx.setStorageSync(this.KEYS.EVALUATION_CACHE, cache)
    } catch (error) {
      console.error('清理过期缓存失败:', error)
    }
  }

  /**
   * 获取存储使用情况
   */
  static async getStorageInfo(): Promise<{ used: number, limit: number }> {
    return new Promise((resolve) => {
      wx.getStorageInfo({
        success: (res) => {
          resolve({
            used: res.currentSize,
            limit: res.limitSize
          })
        },
        fail: () => {
          resolve({ used: 0, limit: 0 })
        }
      })
    })
  }

  /**
   * 清空所有数据
   */
  static async clearAllData(): Promise<void> {
    try {
      wx.clearStorageSync()
    } catch (error) {
      console.error('清空数据失败:', error)
      throw error
    }
  }

  /**
   * 生成唯一ID
   */
  private static generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2)
  }

  /**
   * 导出数据
   */
  static async exportData(): Promise<string> {
    try {
      const history = await this.getAnalysisHistory()
      const settings = await this.getUserSettings()

      const exportData = {
        version: '1.0',
        exportTime: new Date().toISOString(),
        history,
        settings
      }

      return JSON.stringify(exportData, null, 2)
    } catch (error) {
      console.error('导出数据失败:', error)
      throw error
    }
  }

  /**
   * 导入数据
   */
  static async importData(jsonData: string): Promise<void> {
    try {
      const data = JSON.parse(jsonData)

      if (data.version !== '1.0') {
        throw new Error('不支持的数据版本')
      }

      if (data.history) {
        wx.setStorageSync(this.KEYS.ANALYSIS_HISTORY, data.history)
      }

      if (data.settings) {
        wx.setStorageSync(this.KEYS.USER_SETTINGS, data.settings)
      }
    } catch (error) {
      console.error('导入数据失败:', error)
      throw error
    }
  }
}
