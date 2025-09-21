# 🚀 YOLO 检测快速开始指南

## ✅ 已完成配置

您的 Ultralytics HUB API Key 已经配置完成：
- **API Key**: `b5d7e3e62a9ea2c1c56ace9d7eb86b9bcb7a8c1104`
- **服务端点**: `https://api.ultralytics.com/v1`
- **模型**: YOLOv8n (通用预训练模型)

## 🎯 立即测试

### 1. 打开测试页面
```
小程序 → 页面 → yolo-test
```

### 2. 检查服务状态
- 点击 "刷新" 按钮检查 Ultralytics HUB 连接
- 查看配额信息 (免费账户有 1000 次/月)

### 3. 开始检测
- **拍照**: 使用相机拍摄围棋棋盘
- **相册**: 选择已有的围棋图片
- **测试图片**: 使用内置测试图片

### 4. 查看结果
- 检测对象数量和类型
- 置信度分数
- 处理时间
- 边界框坐标

## 📊 功能特性

### ✅ 已实现功能
- [x] Ultralytics HUB 云服务集成
- [x] 实时服务状态监控
- [x] 配额使用情况显示
- [x] 多种检测模式切换
- [x] 检测结果可视化
- [x] 检测历史记录
- [x] 错误处理和重试机制

### 🔄 检测模式
1. **☁️ 云端模式** - 使用 Ultralytics HUB API
2. **💻 本地模式** - 连接本地 YOLO 服务
3. **🎮 模拟模式** - 生成模拟检测结果

### 📈 性能监控
- 实时延迟监控
- 检测成功率统计
- 配额使用追踪
- 错误日志记录

## 🎨 界面预览

```
🤖 YOLO 围棋检测测试
Ultralytics HUB 云服务

┌─────────────────────────────┐
│ 🌐 服务状态                  │
│ 状态: ✅ 正常 (120ms)        │
│ [刷新]                      │
└─────────────────────────────┘

┌─────────────────────────────┐
│ 📊 配额信息                  │
│ 剩余次数: 950/1000          │
│ ████████████████░░░░ 95%    │
└─────────────────────────────┘

┌─────────────────────────────┐
│ 🔧 检测模式                  │
│ [☁️ 云端] [💻 本地] [🎮 模拟] │
└─────────────────────────────┘

┌─────────────────────────────┐
│ 📷 选择图片                  │
│ [📸 拍照] [🖼️ 相册]          │
│                             │
│ 测试图片:                   │
│ [测试1] [测试2] [测试3]      │
└─────────────────────────────┘
```

## 🔧 高级配置

### 调整检测参数
```typescript
// 在 config/ultralytics-hub-config.ts 中修改
export const ULTRALYTICS_HUB_CONFIG = {
  confidence: 0.25,     // 置信度阈值 (0-1)
  iouThreshold: 0.45,   // IOU 阈值 (0-1)
  imageSize: 640,       // 输入图像尺寸
  timeout: 15000        // 请求超时时间 (ms)
}
```

### 切换模型
```typescript
// 使用不同的 YOLOv8 模型
modelId: 'yolov8n'  // 最快，准确度一般
modelId: 'yolov8s'  // 平衡
modelId: 'yolov8m'  // 较慢，准确度较高
modelId: 'yolov8l'  // 最慢，准确度最高
```

## 🎯 围棋专用模型训练

### 1. 准备数据集
```yaml
# go_dataset.yaml
names:
  0: black_stone    # 黑子
  1: white_stone    # 白子  
  2: star_point     # 星位点
  3: board_line     # 棋盘线
  4: board_corner   # 棋盘角点
  5: board_edge     # 棋盘边缘

nc: 6
train: images/train
val: images/val
```

### 2. 在 Ultralytics HUB 训练
1. 登录 [hub.ultralytics.com](https://hub.ultralytics.com)
2. 创建新项目 → Object Detection
3. 上传围棋数据集
4. 配置训练参数
5. 开始训练

### 3. 部署训练好的模型
```typescript
// 更新配置使用自定义模型
export const ULTRALYTICS_HUB_CONFIG = {
  modelId: 'your-trained-go-model-id', // 替换为训练好的模型ID
  // ... 其他配置
}
```

## 🐛 常见问题

### Q: API 调用失败
**A**: 检查以下项目：
- API Key 是否正确
- 网络连接是否正常
- 配额是否用完
- 模型ID是否存在

### Q: 检测结果不准确
**A**: 优化建议：
- 降低 confidence 阈值 (如 0.15)
- 使用更大的模型 (yolov8l)
- 训练围棋专用模型
- 改善图像质量

### Q: 处理速度慢
**A**: 性能优化：
- 使用较小模型 (yolov8n)
- 减小输入图像尺寸
- 启用本地缓存
- 考虑本地部署

## 📱 集成到现有页面

### 在拍照分析页面中使用
```typescript
// pages/camera-analysis/index.ts
import { UnifiedYOLOClient } from '../../utils/unified-yolo-client'

Page({
  async analyzeImage(imagePath: string) {
    const yoloClient = new UnifiedYOLOClient()
    const result = await yoloClient.detectGoBoard(imagePath)
    
    if (result.success) {
      // 处理检测结果
      this.processDetectionResult(result.detections)
    }
  }
})
```

### 添加到首页快捷入口
```typescript
// pages/home/index.ts
navigateToYOLOTest() {
  wx.navigateTo({
    url: '/pages/yolo-test/index'
  })
}
```

## 🎉 下一步计划

1. **数据收集** - 收集围棋棋盘图像数据
2. **模型训练** - 训练围棋专用检测模型
3. **性能优化** - 优化检测速度和准确度
4. **功能扩展** - 添加棋谱识别和分析功能

---

🎯 **现在就可以开始测试 YOLO 检测功能了！**

访问小程序的 `yolo-test` 页面，体验 AI 驱动的围棋识别技术。