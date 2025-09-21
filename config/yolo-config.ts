// YOLO配置管理
export interface YOLOConfig {
  mode: 'cloud' | 'local' | 'simulator'
  apiEndpoint: string
  apiKey?: string
  timeout: number
  retryCount: number
  confidence: number
  iouThreshold: number
}

export const YOLO_CONFIGS: Record<string, YOLOConfig> = {
  // 生产环境配置
  production: {
    mode: 'cloud',
    apiEndpoint: 'https://api.ultralytics.com/v1',
    apiKey: 'b5d7e3e62a9ea2c1c56ace9d7eb86b9bcb7a8c1104',
    timeout: 15000,
    retryCount: 3,
    confidence: 0.25,
    iouThreshold: 0.45
  },

  // 开发环境配置
  development: {
    mode: 'local',
    apiEndpoint: 'http://localhost:3001/api',
    timeout: 10000,
    retryCount: 2,
    confidence: 0.25,
    iouThreshold: 0.45
  },

  // 测试环境配置
  testing: {
    mode: 'simulator',
    apiEndpoint: '',
    timeout: 2000,
    retryCount: 1,
    confidence: 0.25,
    iouThreshold: 0.45
  },

  // 演示模式配置
  demo: {
    mode: 'simulator',
    apiEndpoint: '',
    timeout: 1000,
    retryCount: 0,
    confidence: 0.3,
    iouThreshold: 0.5
  }
}

/**
 * 云服务提供商配置
 */
export const CLOUD_PROVIDERS = {
  // Roboflow配置
  roboflow: {
    baseURL: 'https://detect.roboflow.com',
    modelId: 'go-board-detection/1',
    apiKeyParam: 'api_key'
  },

  // Ultralytics HUB配置
  ultralytics: {
    baseURL: 'https://api.ultralytics.com/v1',
    modelId: 'your-model-id',
    authHeader: 'Authorization'
  },

  // 自定义云服务配置
  custom: {
    baseURL: 'https://your-custom-api.com/api',
    modelId: 'go-detection-v1',
    authHeader: 'X-API-Key'
  }
}

/**
 * 获取当前YOLO配置
 */
export function getCurrentYOLOConfig(): YOLOConfig {
  // 可以通过环境变量或其他方式确定当前环境
  const env = getCurrentEnvironment()
  return YOLO_CONFIGS[env] || YOLO_CONFIGS.demo
}

/**
 * 获取当前环境
 */
function getCurrentEnvironment(): string {
  // 在微信小程序中，可以通过以下方式判断环境
  try {
    const accountInfo = wx.getAccountInfoSync()
    const envVersion = accountInfo.miniProgram.envVersion

    switch (envVersion) {
    case 'develop':
      return 'development'
    case 'trial':
      return 'testing'
    case 'release':
      return 'production'
    default:
      return 'demo'
    }
  } catch (error) {
    // 如果获取失败，默认使用演示模式
    return 'demo'
  }
}

/**
 * 动态更新配置
 */
export class YOLOConfigManager {
  private static currentConfig: YOLOConfig | null = null

  /**
   * 获取配置
   */
  static getConfig(): YOLOConfig {
    if (!this.currentConfig) {
      this.currentConfig = getCurrentYOLOConfig()
    }
    return this.currentConfig
  }

  /**
   * 更新配置
   */
  static updateConfig(newConfig: Partial<YOLOConfig>): void {
    this.currentConfig = {
      ...this.getConfig(),
      ...newConfig
    }
  }

  /**
   * 重置配置
   */
  static resetConfig(): void {
    this.currentConfig = null
  }

  /**
   * 切换模式
   */
  static switchMode(mode: 'cloud' | 'local' | 'simulator'): void {
    const config = this.getConfig()

    switch (mode) {
    case 'cloud':
      this.updateConfig({
        mode: 'cloud',
        apiEndpoint: YOLO_CONFIGS.production.apiEndpoint,
        apiKey: YOLO_CONFIGS.production.apiKey
      })
      break

    case 'local':
      this.updateConfig({
        mode: 'local',
        apiEndpoint: YOLO_CONFIGS.development.apiEndpoint,
        apiKey: undefined
      })
      break

    case 'simulator':
      this.updateConfig({
        mode: 'simulator',
        apiEndpoint: '',
        apiKey: undefined
      })
      break
    }
  }

  /**
   * 验证配置
   */
  static validateConfig(config: YOLOConfig): boolean {
    if (config.mode === 'cloud' && !config.apiKey) {
      console.warn('云端模式需要API密钥')
      return false
    }

    if (config.mode === 'local' && !config.apiEndpoint) {
      console.warn('本地模式需要API端点')
      return false
    }

    if (config.confidence < 0 || config.confidence > 1) {
      console.warn('置信度阈值应在0-1之间')
      return false
    }

    if (config.iouThreshold < 0 || config.iouThreshold > 1) {
      console.warn('IOU阈值应在0-1之间')
      return false
    }

    return true
  }

  /**
   * 获取配置状态
   */
  static getConfigStatus(): {
    mode: string
    endpoint: string
    hasApiKey: boolean
    isValid: boolean
    } {
    const config = this.getConfig()

    return {
      mode: config.mode,
      endpoint: config.apiEndpoint,
      hasApiKey: !!config.apiKey,
      isValid: this.validateConfig(config)
    }
  }
}
