// Ultralytics HUB 云服务配置
export interface UltralyticsHubConfig {
  apiKey: string
  modelId: string
  baseURL: string
  timeout: number
  confidence: number
  iouThreshold: number
  imageSize: number
}

export const ULTRALYTICS_HUB_CONFIG: UltralyticsHubConfig = {
  apiKey: 'b5d7e3e62a9ea2c1c56ace9d7eb86b9bcb7a8c1104', // 您的 Ultralytics HUB API Key
  modelId: 'yolov8n', // 使用预训练的 YOLOv8n 模型，后续可替换为围棋专用模型
  baseURL: 'https://api.ultralytics.com/v1',
  timeout: 15000,
  confidence: 0.25,
  iouThreshold: 0.45,
  imageSize: 640
}

/**
 * Ultralytics HUB API 端点
 */
export const ULTRALYTICS_ENDPOINTS = {
  // 模型推理
  predict: (modelId: string) => `/predict/${modelId}`,

  // 模型信息
  modelInfo: (modelId: string) => `/models/${modelId}`,

  // 训练状态
  training: (modelId: string) => `/models/${modelId}/training`,

  // 数据集管理
  datasets: '/datasets',

  // 用户信息
  user: '/user',

  // 健康检查
  health: '/health'
}

/**
 * 支持的模型类型
 */
export const ULTRALYTICS_MODEL_TYPES = {
  YOLOV8N: 'yolov8n',
  YOLOV8S: 'yolov8s',
  YOLOV8M: 'yolov8m',
  YOLOV8L: 'yolov8l',
  YOLOV8X: 'yolov8x',
  YOLOV9: 'yolov9',
  YOLOV10: 'yolov10'
}

/**
 * 围棋检测类别映射
 */
export const GO_DETECTION_CLASSES = {
  0: 'black_stone',
  1: 'white_stone',
  2: 'star_point',
  3: 'board_line',
  4: 'board_corner',
  5: 'board_edge'
}

/**
 * Ultralytics HUB 错误码
 */
export const ULTRALYTICS_ERROR_CODES = {
  INVALID_API_KEY: 'INVALID_API_KEY',
  MODEL_NOT_FOUND: 'MODEL_NOT_FOUND',
  QUOTA_EXCEEDED: 'QUOTA_EXCEEDED',
  IMAGE_TOO_LARGE: 'IMAGE_TOO_LARGE',
  INVALID_FORMAT: 'INVALID_FORMAT',
  RATE_LIMITED: 'RATE_LIMITED'
}
