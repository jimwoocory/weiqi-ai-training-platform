# Ultralytics HUB 云服务配置指南

## 🌟 Ultralytics HUB 简介

[Ultralytics HUB](https://hub.ultralytics.com) 是 Ultralytics 官方提供的云端AI平台，支持：

- **无代码训练** - 拖拽式模型训练
- **云端推理** - 高性能API服务
- **模型管理** - 版本控制和部署
- **数据集管理** - 标注和管理工具

## 🚀 快速开始

### 1. 注册 Ultralytics HUB 账户

1. 访问 [https://hub.ultralytics.com](https://hub.ultralytics.com)
2. 使用 GitHub/Google 账户注册
3. 完成邮箱验证

### 2. 获取 API Key

```bash
# 在 HUB 控制台中
1. 点击右上角头像 → Settings
2. 找到 "API Keys" 部分
3. 点击 "Generate New Key"
4. 复制生成的 API Key
```

### 3. 创建围棋检测模型

#### 方案A: 使用预训练模型
```python
# 如果已有围棋数据集
from ultralytics import YOLO

# 加载预训练模型
model = YOLO('yolov8n.pt')

# 上传到 HUB 并训练
model.train(
    data='path/to/go_dataset.yaml',
    epochs=100,
    project='go-detection',
    name='go-board-v1'
)
```

#### 方案B: 在 HUB 网页端训练
1. 登录 HUB → 点击 "New Model"
2. 选择 "Object Detection"
3. 上传围棋数据集 (YOLO格式)
4. 配置训练参数
5. 开始训练

### 4. 配置小程序

```typescript
// 更新配置文件
// config/ultralytics-hub-config.ts

export const ULTRALYTICS_HUB_CONFIG = {
  apiKey: 'your-actual-api-key-here', // 替换为真实API Key
  modelId: 'your-model-id-here',      // 替换为模型ID
  baseURL: 'https://api.ultralytics.com/v1',
  timeout: 15000,
  confidence: 0.25,
  iouThreshold: 0.45,
  imageSize: 640
}
```

## 📊 数据集准备

### 围棋检测类别定义

```yaml
# go_dataset.yaml
names:
  0: black_stone    # 黑子
  1: white_stone    # 白子
  2: star_point     # 星位点
  3: board_line     # 棋盘线
  4: board_corner   # 棋盘角点
  5: board_edge     # 棋盘边缘

nc: 6  # 类别数量

# 数据集路径
train: images/train
val: images/val
test: images/test
```

### 标注格式 (YOLO)

```txt
# 每个图像对应一个 .txt 文件
# 格式: class_id center_x center_y width height (归一化坐标)

# 示例: image001.txt
0 0.5 0.3 0.05 0.05    # 黑子
1 0.6 0.4 0.05 0.05    # 白子
2 0.25 0.25 0.02 0.02  # 星位点
```

### 数据集结构

```
go_dataset/
├── images/
│   ├── train/
│   │   ├── img001.jpg
│   │   ├── img002.jpg
│   │   └── ...
│   ├── val/
│   │   ├── val001.jpg
│   │   └── ...
│   └── test/
│       └── ...
├── labels/
│   ├── train/
│   │   ├── img001.txt
│   │   ├── img002.txt
│   │   └── ...
│   ├── val/
│   └── test/
└── go_dataset.yaml
```

## 🔧 高级配置

### 模型性能优化

```typescript
// 针对不同场景的配置
export const PERFORMANCE_CONFIGS = {
  // 高精度模式
  highAccuracy: {
    confidence: 0.15,
    iouThreshold: 0.3,
    imageSize: 1280,
    model: 'yolov8l'  // 大模型
  },
  
  // 平衡模式
  balanced: {
    confidence: 0.25,
    iouThreshold: 0.45,
    imageSize: 640,
    model: 'yolov8n'  // 标准模型
  },
  
  // 快速模式
  fastMode: {
    confidence: 0.35,
    iouThreshold: 0.6,
    imageSize: 416,
    model: 'yolov8n'  // 小模型
  }
}
```

### 错误处理和重试

```typescript
// 增强的错误处理
export class EnhancedUltralyticsClient extends UltralyticsHubClient {
  async detectWithRetry(imagePath: string, maxRetries = 3): Promise<any> {
    let lastError: Error
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`检测尝试 ${attempt}/${maxRetries}`)
        
        const result = await this.detectGoBoard(imagePath)
        
        if (result.success) {
          return result
        }
        
        // 根据错误类型决定是否重试
        if (this.shouldRetry(result.error_code)) {
          await this.delay(attempt * 1000) // 递增延迟
          continue
        } else {
          throw new Error(result.error)
        }
        
      } catch (error) {
        lastError = error
        
        if (attempt === maxRetries) {
          throw lastError
        }
        
        await this.delay(attempt * 1000)
      }
    }
    
    throw lastError!
  }
  
  private shouldRetry(errorCode?: string): boolean {
    const retryableCodes = [
      'RATE_LIMITED',
      'NETWORK_ERROR',
      'TIMEOUT'
    ]
    
    return retryableCodes.includes(errorCode || '')
  }
  
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }
}
```

## 📱 小程序集成示例

### 完整使用示例

```typescript
// pages/camera-analysis/index.ts
import { UnifiedYOLOClient } from '../../utils/unified-yolo-client'

Page({
  data: {
    imagePath: '',
    detectionResult: null,
    isDetecting: false,
    quotaInfo: null
  },
  
  async onLoad() {
    // 初始化 YOLO 客户端
    this.yoloClient = new UnifiedYOLOClient()
    
    // 检查服务状态
    await this.checkServiceStatus()
    
    // 获取配额信息
    await this.loadQuotaInfo()
  },
  
  async checkServiceStatus() {
    try {
      const status = await this.yoloClient.checkServiceStatus()
      console.log('服务状态:', status)
      
      if (!status.available) {
        wx.showToast({
          title: '检测服务不可用',
          icon: 'error'
        })
      }
    } catch (error) {
      console.error('检查服务状态失败:', error)
    }
  },
  
  async loadQuotaInfo() {
    try {
      const quota = await this.yoloClient.getUltralyticsQuota()
      
      if (quota && quota.success) {
        this.setData({
          quotaInfo: quota.quota
        })
        
        // 检查配额是否充足
        if (quota.quota.remaining < 10) {
          wx.showModal({
            title: '配额不足',
            content: `剩余检测次数: ${quota.quota.remaining}`,
            showCancel: false
          })
        }
      }
    } catch (error) {
      console.error('获取配额信息失败:', error)
    }
  },
  
  async takePhoto() {
    try {
      const res = await wx.chooseMedia({
        count: 1,
        mediaType: ['image'],
        sourceType: ['camera'],
        camera: 'back'
      })
      
      if (res.tempFiles.length > 0) {
        const imagePath = res.tempFiles[0].tempFilePath
        this.setData({ imagePath })
        
        // 自动开始检测
        await this.startDetection(imagePath)
      }
    } catch (error) {
      console.error('拍照失败:', error)
      wx.showToast({
        title: '拍照失败',
        icon: 'error'
      })
    }
  },
  
  async startDetection(imagePath: string) {
    this.setData({ isDetecting: true })
    
    try {
      console.log('开始 Ultralytics HUB 检测...')
      
      const result = await this.yoloClient.detectGoBoard(imagePath)
      
      this.setData({
        detectionResult: result,
        isDetecting: false
      })
      
      if (result.success) {
        wx.showToast({
          title: `检测到 ${result.detections.length} 个对象`,
          icon: 'success'
        })
        
        // 更新配额信息
        await this.loadQuotaInfo()
      } else {
        wx.showToast({
          title: result.error || '检测失败',
          icon: 'error'
        })
      }
      
    } catch (error) {
      console.error('检测失败:', error)
      
      this.setData({ isDetecting: false })
      
      wx.showToast({
        title: '检测服务异常',
        icon: 'error'
      })
    }
  }
})
```

### 配额监控组件

```typescript
// components/quota-monitor/index.ts
Component({
  properties: {
    quotaInfo: {
      type: Object,
      value: null
    }
  },
  
  methods: {
    getQuotaColor(): string {
      const { quotaInfo } = this.data
      if (!quotaInfo) return '#999'
      
      const percentage = quotaInfo.remaining / quotaInfo.limit
      
      if (percentage > 0.5) return '#52c41a'  // 绿色
      if (percentage > 0.2) return '#faad14'  // 橙色
      return '#f5222d'  // 红色
    },
    
    getQuotaText(): string {
      const { quotaInfo } = this.data
      if (!quotaInfo) return '配额信息不可用'
      
      return `${quotaInfo.remaining}/${quotaInfo.limit} 次`
    }
  }
})
```

## 💰 定价和配额

### 免费套餐
- **1000次/月** 免费推理
- **基础模型** 支持
- **社区支持**

### 付费套餐
- **Pro**: $19/月 - 10,000次推理
- **Team**: $49/月 - 50,000次推理  
- **Enterprise**: 定制价格

### 配额管理建议

```typescript
// 配额优化策略
export class QuotaManager {
  static shouldUseCache(imagePath: string): boolean {
    // 检查是否有缓存结果
    const cacheKey = this.generateCacheKey(imagePath)
    return wx.getStorageSync(cacheKey) !== ''
  }
  
  static async getCachedResult(imagePath: string): Promise<any> {
    const cacheKey = this.generateCacheKey(imagePath)
    return wx.getStorageSync(cacheKey)
  }
  
  static async cacheResult(imagePath: string, result: any): Promise<void> {
    const cacheKey = this.generateCacheKey(imagePath)
    
    // 缓存24小时
    const cacheData = {
      result,
      timestamp: Date.now(),
      expiry: Date.now() + 24 * 60 * 60 * 1000
    }
    
    wx.setStorageSync(cacheKey, cacheData)
  }
  
  private static generateCacheKey(imagePath: string): string {
    // 基于图像内容生成缓存键
    return `yolo_cache_${this.hashString(imagePath)}`
  }
  
  private static hashString(str: string): string {
    let hash = 0
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i)
      hash = ((hash << 5) - hash) + char
      hash = hash & hash // 转换为32位整数
    }
    return hash.toString()
  }
}
```

## 🔍 调试和监控

### 日志记录

```typescript
// utils/yolo-logger.ts
export class YOLOLogger {
  static logDetection(request: any, response: any, duration: number) {
    const logData = {
      timestamp: new Date().toISOString(),
      imageSize: request.imageSize,
      confidence: request.confidence,
      detectionCount: response.detections?.length || 0,
      processingTime: duration,
      success: response.success,
      error: response.error
    }
    
    console.log('YOLO检测日志:', logData)
    
    // 保存到本地存储用于分析
    this.saveToLocalStorage(logData)
  }
  
  private static saveToLocalStorage(logData: any) {
    try {
      const logs = wx.getStorageSync('yolo_logs') || []
      logs.push(logData)
      
      // 只保留最近100条记录
      if (logs.length > 100) {
        logs.splice(0, logs.length - 100)
      }
      
      wx.setStorageSync('yolo_logs', logs)
    } catch (error) {
      console.error('保存日志失败:', error)
    }
  }
  
  static getLogs(): any[] {
    return wx.getStorageSync('yolo_logs') || []
  }
  
  static clearLogs() {
    wx.removeStorageSync('yolo_logs')
  }
}
```

现在您可以直接使用 Ultralytics HUB 的云服务了！

## 🎯 下一步操作

1. **注册 HUB 账户** → 获取 API Key
2. **准备围棋数据集** → 训练专用模型  
3. **更新配置文件** → 填入真实的 API Key 和模型ID
4. **测试集成** → 验证检测功能

需要我帮您：
- 准备围棋数据集？
- 配置训练参数？
- 集成到现有页面？