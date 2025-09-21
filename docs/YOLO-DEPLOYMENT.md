# Light-YOLOv8 模型部署指南

## 🎯 部署方案概述

为了让围棋识别功能正常工作，需要部署Light-YOLOv8模型。我们提供三种部署方案：

### 方案对比

| 方案 | 优势 | 劣势 | 适用场景 |
|------|------|------|----------|
| **云端API** | 无需本地资源、易于维护 | 需要网络、有延迟 | 生产环境推荐 |
| **本地服务** | 响应快、无网络依赖 | 需要GPU资源 | 开发测试 |
| **模拟模式** | 快速开发、无依赖 | 功能受限 | 原型验证 |

## 🚀 方案一：云端API部署（推荐）

### 1. 使用现有云服务

#### Roboflow API
```typescript
// 配置Roboflow API
const ROBOFLOW_CONFIG = {
  apiKey: 'your-roboflow-api-key',
  modelId: 'go-board-detection/1',
  confidence: 0.25,
  overlap: 0.45
}

// API调用示例
const detectWithRoboflow = async (imageBase64: string) => {
  const response = await fetch(`https://detect.roboflow.com/${ROBOFLOW_CONFIG.modelId}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: `api_key=${ROBOFLOW_CONFIG.apiKey}&image=${imageBase64}`
  })
  return response.json()
}
```

#### Ultralytics HUB
```typescript
// 配置Ultralytics HUB
const ULTRALYTICS_CONFIG = {
  apiKey: 'your-ultralytics-api-key',
  modelId: 'your-model-id'
}

const detectWithUltralytics = async (imageFile: File) => {
  const formData = new FormData()
  formData.append('image', imageFile)
  
  const response = await fetch(`https://api.ultralytics.com/v1/predict/${ULTRALYTICS_CONFIG.modelId}`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${ULTRALYTICS_CONFIG.apiKey}`
    },
    body: formData
  })
  return response.json()
}
```

### 2. 自建云端服务

#### Docker部署
```dockerfile
# Dockerfile
FROM ultralytics/yolov8:latest

# 安装依赖
RUN pip install fastapi uvicorn python-multipart

# 复制模型文件
COPY models/go-board-yolov8n.pt /app/model.pt
COPY api/ /app/

WORKDIR /app

# 启动API服务
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

#### FastAPI服务端
```python
# api/main.py
from fastapi import FastAPI, File, UploadFile
from ultralytics import YOLO
import cv2
import numpy as np
from PIL import Image
import io

app = FastAPI()
model = YOLO('/app/model.pt')

@app.post("/detect/go-board")
async def detect_go_board(image: UploadFile = File(...)):
    # 读取图像
    image_bytes = await image.read()
    image_pil = Image.open(io.BytesIO(image_bytes))
    image_np = np.array(image_pil)
    
    # YOLO推理
    results = model(image_np)
    
    # 解析结果
    detections = []
    for result in results:
        boxes = result.boxes
        if boxes is not None:
            for box in boxes:
                detections.append({
                    "class": model.names[int(box.cls)],
                    "confidence": float(box.conf),
                    "bbox": box.xyxy[0].tolist()
                })
    
    return {
        "success": True,
        "detections": detections,
        "processing_time": 0  # 可以添加计时
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy", "model_loaded": True}
```

## 🔧 方案二：本地服务部署

### 1. 环境准备
```bash
# 创建Python环境
conda create -n yolo-go python=3.9
conda activate yolo-go

# 安装依赖
pip install ultralytics
pip install fastapi uvicorn
pip install opencv-python
pip install pillow
```

### 2. 模型训练/下载
```python
# train_go_model.py
from ultralytics import YOLO

# 方式1: 使用预训练模型微调
model = YOLO('yolov8n.pt')
model.train(
    data='go_board_dataset.yaml',  # 数据集配置
    epochs=100,
    imgsz=640,
    batch=16,
    name='go-board-yolov8n'
)

# 方式2: 下载已训练模型
# 从Roboflow或其他平台下载围棋数据集训练的模型
```

### 3. 本地API服务
```python
# local_api.py
import uvicorn
from fastapi import FastAPI, File, UploadFile
from ultralytics import YOLO
import cv2
import numpy as np
from PIL import Image
import io
import time

app = FastAPI()

# 加载模型
try:
    model = YOLO('models/go-board-yolov8n.pt')
    print("模型加载成功")
except Exception as e:
    print(f"模型加载失败: {e}")
    model = None

@app.post("/api/detect/go-board")
async def detect_go_board(image: UploadFile = File(...)):
    if model is None:
        return {"success": False, "error": "模型未加载"}
    
    start_time = time.time()
    
    try:
        # 读取图像
        image_bytes = await image.read()
        image_pil = Image.open(io.BytesIO(image_bytes))
        image_np = np.array(image_pil)
        
        # YOLO推理
        results = model(image_np, conf=0.25, iou=0.45)
        
        # 解析结果
        detections = []
        for result in results:
            boxes = result.boxes
            if boxes is not None:
                for box in boxes:
                    detections.append({
                        "class": model.names[int(box.cls)],
                        "confidence": float(box.conf),
                        "bbox": box.xyxy[0].tolist()
                    })
        
        processing_time = (time.time() - start_time) * 1000
        
        return {
            "success": True,
            "detections": detections,
            "processing_time": processing_time,
            "model_info": {
                "version": "yolov8n",
                "input_size": [640, 640]
            }
        }
        
    except Exception as e:
        return {"success": False, "error": str(e)}

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)
```

## 🎮 方案三：模拟模式（开发测试）

### 智能模拟器
```typescript
// utils/yolo-simulator.ts
export class YOLOSimulator {
  /**
   * 模拟YOLO检测结果
   */
  static async simulateDetection(imagePath: string): Promise<YOLODetectionResponse> {
    // 模拟处理时间
    await new Promise(resolve => setTimeout(resolve, 200 + Math.random() * 300))
    
    // 分析图像生成合理的模拟数据
    const imageInfo = await this.analyzeImage(imagePath)
    const detections = this.generateRealisticDetections(imageInfo)
    
    return {
      success: true,
      detections,
      processingTime: 50 + Math.random() * 100,
      modelInfo: {
        version: 'simulator-v1.0',
        inputSize: [640, 640]
      }
    }
  }
  
  /**
   * 分析图像特征
   */
  private static async analyzeImage(imagePath: string): Promise<any> {
    return new Promise((resolve) => {
      wx.getImageInfo({
        src: imagePath,
        success: (res) => {
          resolve({
            width: res.width,
            height: res.height,
            aspectRatio: res.width / res.height
          })
        },
        fail: () => {
          resolve({ width: 640, height: 640, aspectRatio: 1.0 })
        }
      })
    })
  }
  
  /**
   * 生成真实感的检测结果
   */
  private static generateRealisticDetections(imageInfo: any): any[] {
    const detections = []
    const { width, height } = imageInfo
    
    // 模拟棋盘网格
    const gridSize = Math.min(width, height) / 20
    const offsetX = (width - gridSize * 18) / 2
    const offsetY = (height - gridSize * 18) / 2
    
    // 生成星位点
    const starPoints = [
      [3, 3], [9, 3], [15, 3],
      [3, 9], [9, 9], [15, 9],
      [3, 15], [9, 15], [15, 15]
    ]
    
    starPoints.forEach(([x, y]) => {
      detections.push({
        class: 'star_point',
        confidence: 0.95 + Math.random() * 0.05,
        bbox: [
          offsetX + x * gridSize - 5,
          offsetY + y * gridSize - 5,
          offsetX + x * gridSize + 5,
          offsetY + y * gridSize + 5
        ]
      })
    })
    
    // 生成随机棋子
    const stoneCount = 20 + Math.floor(Math.random() * 40)
    const usedPositions = new Set()
    
    for (let i = 0; i < stoneCount; i++) {
      let x, y, posKey
      do {
        x = Math.floor(Math.random() * 19)
        y = Math.floor(Math.random() * 19)
        posKey = `${x},${y}`
      } while (usedPositions.has(posKey))
      
      usedPositions.add(posKey)
      
      const stoneClass = Math.random() > 0.5 ? 'black_stone' : 'white_stone'
      const stoneSize = gridSize * 0.8
      
      detections.push({
        class: stoneClass,
        confidence: 0.8 + Math.random() * 0.2,
        bbox: [
          offsetX + x * gridSize - stoneSize/2,
          offsetY + y * gridSize - stoneSize/2,
          offsetX + x * gridSize + stoneSize/2,
          offsetY + y * gridSize + stoneSize/2
        ]
      })
    }
    
    return detections
  }
}
```

## 📱 小程序端适配

### 配置管理
```typescript
// config/yolo-config.ts
export interface YOLOConfig {
  mode: 'cloud' | 'local' | 'simulator'
  apiEndpoint: string
  apiKey?: string
  timeout: number
  retryCount: number
}

export const YOLO_CONFIGS: Record<string, YOLOConfig> = {
  production: {
    mode: 'cloud',
    apiEndpoint: 'https://your-api.com/api',
    apiKey: 'your-production-key',
    timeout: 10000,
    retryCount: 3
  },
  
  development: {
    mode: 'local',
    apiEndpoint: 'http://127.0.0.1:8000/api',
    timeout: 5000,
    retryCount: 1
  },
  
  simulator: {
    mode: 'simulator',
    apiEndpoint: '',
    timeout: 1000,
    retryCount: 0
  }
}

// 获取当前配置
export function getCurrentYOLOConfig(): YOLOConfig {
  const env = process.env.NODE_ENV || 'development'
  return YOLO_CONFIGS[env] || YOLO_CONFIGS.simulator
}
```

### 统一接口
```typescript
// utils/yolo-client.ts
import { YOLOSimulator } from './yolo-simulator'
import { getCurrentYOLOConfig } from '../config/yolo-config'

export class UnifiedYOLOClient {
  private config = getCurrentYOLOConfig()
  
  async detectGoBoard(imagePath: string): Promise<YOLODetectionResponse> {
    switch (this.config.mode) {
      case 'cloud':
        return this.detectWithCloudAPI(imagePath)
      
      case 'local':
        return this.detectWithLocalAPI(imagePath)
      
      case 'simulator':
        return YOLOSimulator.simulateDetection(imagePath)
      
      default:
        throw new Error(`不支持的模式: ${this.config.mode}`)
    }
  }
  
  private async detectWithCloudAPI(imagePath: string): Promise<YOLODetectionResponse> {
    const base64Image = await this.imageToBase64(imagePath)
    
    const response = await fetch(`${this.config.apiEndpoint}/detect/go-board`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.apiKey}`
      },
      body: JSON.stringify({
        image: base64Image,
        confidence: 0.25,
        iou_threshold: 0.45
      })
    })
    
    return response.json()
  }
  
  private async detectWithLocalAPI(imagePath: string): Promise<YOLODetectionResponse> {
    const formData = new FormData()
    
    // 微信小程序中需要特殊处理
    const fileInfo = await this.getFileInfo(imagePath)
    formData.append('image', fileInfo)
    
    const response = await fetch(`${this.config.apiEndpoint}/detect/go-board`, {
      method: 'POST',
      body: formData
    })
    
    return response.json()
  }
  
  private async imageToBase64(imagePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      wx.getFileSystemManager().readFile({
        filePath: imagePath,
        encoding: 'base64',
        success: (res) => resolve(res.data as string),
        fail: reject
      })
    })
  }
  
  private async getFileInfo(imagePath: string): Promise<any> {
    // 微信小程序文件处理逻辑
    return { path: imagePath }
  }
}
```

## 🚀 快速开始

### 1. 选择部署方案
```bash
# 开发阶段 - 使用模拟器
npm run dev:simulator

# 本地测试 - 启动本地API
python local_api.py

# 生产环境 - 配置云端API
# 修改 config/yolo-config.ts 中的生产配置
```

### 2. 测试连接
```typescript
// 测试YOLO连接
const client = new UnifiedYOLOClient()
const testResult = await client.detectGoBoard('/path/to/test/image.jpg')
console.log('YOLO测试结果:', testResult)
```

### 3. 集成到应用
```typescript
// 在现有的图像处理器中使用
import { UnifiedYOLOClient } from './utils/yolo-client'

const yoloClient = new UnifiedYOLOClient()
const result = await yoloClient.detectGoBoard(imagePath)
```

## 📊 性能监控

### 监控指标
```typescript
// utils/yolo-monitor.ts
export class YOLOMonitor {
  static async logDetection(result: any, processingTime: number) {
    const metrics = {
      timestamp: Date.now(),
      processingTime,
      detectionCount: result.detections.length,
      avgConfidence: this.calculateAvgConfidence(result.detections),
      success: result.success
    }
    
    // 保存到本地存储或发送到分析服务
    await StorageManager.saveMetrics(metrics)
  }
  
  static calculateAvgConfidence(detections: any[]): number {
    if (detections.length === 0) return 0
    const sum = detections.reduce((acc, det) => acc + det.confidence, 0)
    return sum / detections.length
  }
}
```

现在您可以根据需求选择合适的部署方案：

1. **快速原型** → 使用模拟器模式
2. **本地开发** → 部署本地API服务  
3. **生产环境** → 使用云端API服务

需要我帮您实现哪种方案的详细配置吗？
</text-content>

<tool-calls>

<write_to_file id="mf0jdrirk6h5pux030ij263rm1o89xbf">
<path>weiqi-training-platform/utils/yolo-simulator.ts</path>
<content>// YOLO模拟器 - 用于开发测试
import { YOLODetectionResponse } from './yolo-api-client'

export class YOLOSimulator {
  /**
   * 模拟YOLO检测结果
   */
  static async simulateDetection(imagePath: string): Promise<YOLODetectionResponse> {
    // 模拟网络延迟
    await this.simulateDelay(200, 500)
    
    try {
      // 分析图像生成合理的模拟数据
      const imageInfo = await this.analyzeImage(imagePath)
      const detections = this.generateRealisticDetections(imageInfo)
      
      return {
        success: true,
        detections,
        processingTime: 50 + Math.random() * 100,
        modelInfo: {
          version: 'simulator-v1.0',
          inputSize: [640, 640]
        }
      }
    } catch (error) {
      return {
        success: false,
        detections: [],
        processingTime: 0,
        modelInfo: {
          version: 'simulator-v1.0',
          inputSize: [640, 640]
        }
      }
    }
  }
  
  /**
   * 模拟延迟
   */
  private static async simulateDelay(min: number, max: number): Promise<void> {
    const delay = min + Math.random() * (max - min)
    return new Promise(resolve => setTimeout(resolve, delay))
  }
  
  /**
   * 分析图像特征
   */
  private static async analyzeImage(imagePath: string): Promise<{
    width: number
    height: number
    aspectRatio: number
  }> {
    return new Promise((resolve) => {
      wx.getImageInfo({
        src: imagePath,
        success: (res) => {
          resolve({
            width: res.width,
            height: res.height,
            aspectRatio: res.width / res.height
          })
        },
        fail: () => {
          // 默认值
          resolve({ 
            width: 640, 
            height: 640, 
            aspectRatio: 1.0 
          })
        }
      })
    })
  }
  
  /**
   * 生成真实感的检测结果
   */
  private static generateRealisticDetections(imageInfo: {
    width: number
    height: number
    aspectRatio: number
  }): Array<{
    class: string
    confidence: number
    bbox: [number, number, number, number]
  }> {
    const detections = []
    const { width, height } = imageInfo
    
    // 计算棋盘网格
    const boardSize = Math.min(width, height) * 0.9 // 棋盘占图像90%
    const gridSize = boardSize / 18 // 19路棋盘有18个间隔
    const offsetX = (width - boardSize) / 2
    const offsetY = (height - boardSize) / 2
    
    // 生成星位点 (19路棋盘的9个星位)
    const starPoints = [
      [3, 3], [9, 3], [15, 3],
      [3, 9], [9, 9], [15, 9],
      [3, 15], [9, 15], [15, 15]
    ]
    
    starPoints.forEach(([x, y]) => {
      const centerX = offsetX + x * gridSize
      const centerY = offsetY + y * gridSize
      const size = 6 // 星位点大小
      
      detections.push({
        class: 'star_point',
        confidence: 0.92 + Math.random() * 0.08, // 92-100%置信度
        bbox: [
          centerX - size,
          centerY - size,
          centerX + size,
          centerY + size
        ]
      })
    })
    
    // 生成棋盘线 (简化版，只生成几条主要线条)
    const mainLines = [0, 3, 6, 9, 12, 15, 18] // 主要线条位置
    
    mainLines.forEach(lineIndex => {
      // 垂直线
      detections.push({
        class: 'board_line',
        confidence: 0.85 + Math.random() * 0.1,
        bbox: [
          offsetX + lineIndex * gridSize - 1,
          offsetY,
          offsetX + lineIndex * gridSize + 1,
          offsetY + boardSize
        ]
      })
      
      // 水平线
      detections.push({
        class: 'board_line',
        confidence: 0.85 + Math.random() * 0.1,
        bbox: [
          offsetX,
          offsetY + lineIndex * gridSize - 1,
          offsetX + boardSize,
          offsetY + lineIndex * gridSize + 1
        ]
      })
    })
    
    // 生成随机棋子 (模拟真实对局)
    const stoneCount = this.generateStoneCount()
    const usedPositions = new Set<string>()
    
    // 生成一些常见的开局模式
    const commonOpenings = this.getCommonOpenings()
    const selectedOpening = commonOpenings[Math.floor(Math.random() * commonOpenings.length)]
    
    // 先放置开局棋子
    selectedOpening.forEach(({ x, y, color }) => {
      const posKey = `${x},${y}`
      if (!usedPositions.has(posKey)) {
        usedPositions.add(posKey)
        this.addStoneDetection(detections, x, y, color, offsetX, offsetY, gridSize)
      }
    })
    
    // 随机添加更多棋子
    const remainingStones = Math.max(0, stoneCount - selectedOpening.length)
    for (let i = 0; i < remainingStones; i++) {
      let x, y, posKey
      let attempts = 0
      
      do {
        x = Math.floor(Math.random() * 19)
        y = Math.floor(Math.random() * 19)
        posKey = `${x},${y}`
        attempts++
      } while (usedPositions.has(posKey) && attempts < 50)
      
      if (attempts < 50) {
        usedPositions.add(posKey)
        const color = Math.random() > 0.5 ? 'black' : 'white'
        this.addStoneDetection(detections, x, y, color, offsetX, offsetY, gridSize)
      }
    }
    
    return detections
  }
  
  /**
   * 生成棋子数量
   */
  private static generateStoneCount(): number {
    // 模拟不同阶段的对局
    const gamePhases = [
      { phase: 'opening', min: 10, max: 30, weight: 0.3 },
      { phase: 'middle', min: 30, max: 80, weight: 0.5 },
      { phase: 'endgame', min: 80, max: 150, weight: 0.2 }
    ]
    
    const random = Math.random()
    let cumWeight = 0
    
    for (const phase of gamePhases) {
      cumWeight += phase.weight
      if (random <= cumWeight) {
        return phase.min + Math.floor(Math.random() * (phase.max - phase.min))
      }
    }
    
    return 50 // 默认值
  }
  
  /**
   * 获取常见开局模式
   */
  private static getCommonOpenings(): Array<Array<{x: number, y: number, color: 'black' | 'white'}>> {
    return [
      // 星小目开局
      [
        { x: 3, y: 3, color: 'black' },
        { x: 15, y: 15, color: 'white' },
        { x: 15, y: 3, color: 'black' },
        { x: 3, y: 15, color: 'white' },
        { x: 9, y: 9, color: 'black' }
      ],
      
      // 对角星开局
      [
        { x: 3, y: 3, color: 'black' },
        { x: 15, y: 15, color: 'white' },
        { x: 15, y: 3, color: 'black' },
        { x: 3, y: 15, color: 'white' }
      ],
      
      // 三三开局
      [
        { x: 2, y: 2, color: 'black' },
        { x: 16, y: 16, color: 'white' },
        { x: 16, y: 2, color: 'black' },
        { x: 2, y: 16, color: 'white' }
      ],
      
      // 高目开局
      [
        { x: 3, y: 4, color: 'black' },
        { x: 15, y: 14, color: 'white' },
        { x: 15, y: 4, color: 'black' },
        { x: 3, y: 14, color: 'white' }
      ]
    ]
  }
  
  /**
   * 添加棋子检测结果
   */
  private static addStoneDetection(
    detections: any[],
    x: number,
    y: number,
    color: 'black' | 'white',
    offsetX: number,
    offsetY: number,
    gridSize: number
  ): void {
    const centerX = offsetX + x * gridSize
    const centerY = offsetY + y * gridSize
    const stoneRadius = gridSize * 0.4 // 棋子半径约为格子的40%
    
    // 添加一些随机性来模拟真实检测的不确定性
    const noise = () => (Math.random() - 0.5) * 4 // ±2像素的噪声
    
    detections.push({
      class: color === 'black' ? 'black_stone' : 'white_stone',
      confidence: 0.75 + Math.random() * 0.25, // 75-100%置信度
      bbox: [
        centerX - stoneRadius + noise(),
        centerY - stoneRadius + noise(),
        centerX + stoneRadius + noise(),
        centerY + stoneRadius + noise()
      ]
    })
  }
  
  /**
   * 生成检测统计
   */
  static generateDetectionStats(detections: any[]): {
    blackStones: number
    whiteStones: number
    starPoints: number
    boardLines: number
    totalDetections: number
    avgConfidence: number
  } {
    const stats = {
      blackStones: 0,
      whiteStones: 0,
      starPoints: 0,
      boardLines: 0,
      totalDetections: detections.length,
      avgConfidence: 0
    }
    
    let totalConfidence = 0
    
    detections.forEach(detection => {
      switch (detection.class) {
        case 'black_stone':
          stats.blackStones++
          break
        case 'white_stone':
          stats.whiteStones++
          break
        case 'star_point':
          stats.starPoints++
          break
        case 'board_line':
          stats.boardLines++
          break
      }
      totalConfidence += detection.confidence
    })
    
    stats.avgConfidence = detections.length > 0 ? totalConfidence / detections.length : 0
    
    return stats
  }
  
  /**
   * 模拟检测质量评估
   */
  static simulateQualityAssessment(detections: any[]): {
    isValid: boolean
    confidence: number
    issues: string[]
  } {
    const stats = this.generateDetectionStats(detections)
    const issues: string[] = []
    
    // 检查棋子数量
    if (stats.blackStones + stats.whiteStones < 10) {
      issues.push('检测到的棋子数量较少，可能是图像质量问题')
    }
    
    // 检查星位点
    if (stats.starPoints < 5) {
      issues.push('星位点检测不完整，建议重新拍摄')
    }
    
    // 检查置信度
    if (stats.avgConfidence < 0.8) {
      issues.push('平均置信度较低，建议改善拍摄条件')
    }
    
    // 检查黑白子比例
    const totalStones = stats.blackStones + stats.whiteStones
    if (totalStones > 0) {
      const ratio = Math.abs(stats.blackStones - stats.whiteStones) / totalStones
      if (ratio > 0.3) {
        issues.push('黑白子数量差异较大，请检查识别准确性')
      }
    }
    
    return {
      isValid: issues.length === 0 && stats.avgConfidence > 0.75,
      confidence: stats.avgConfidence,
      issues
    }
  }
}