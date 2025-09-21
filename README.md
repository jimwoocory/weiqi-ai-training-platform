# 棋迹成长中心 - 围棋AI评测小程序

## 项目简介

棋迹成长中心是一款专注于围棋AI评测的微信小程序，通过拍照识别棋盘局面，提供专业的AI分析和评估服务，帮助围棋爱好者提升棋艺水平。

## 核心功能

### 🎯 已实现功能

#### 1. 拍照识别模块
- **智能棋盘识别**: 通过相机拍摄棋盘，自动识别棋子位置
- **图像预处理**: 自动压缩、裁剪和优化图像质量
- **实时预览**: 拍照后即时预览识别结果
- **多格式支持**: 支持19路、13路、9路棋盘识别

#### 2. AI分析系统
- **局面评估**: 基于AI算法分析当前局面优劣
- **最佳落子推荐**: 智能推荐下一步最佳落子点
- **置信度显示**: 显示AI分析的可信度
- **详细解析**: 提供文字形式的局面分析

#### 3. 数据管理
- **历史记录**: 自动保存所有分析历史
- **本地存储**: 支持离线查看历史分析
- **数据导出**: 支持分析结果导出和分享
- **缓存优化**: 智能缓存提升响应速度

### 🚀 技术特色

#### 现代化技术栈
- **TypeScript**: 全面类型安全，提升开发效率
- **MobX**: 响应式状态管理，数据流清晰
- **ESLint + Prettier**: 代码质量保证和统一格式化
- **模块化架构**: 组件化开发，易于维护和扩展

#### 性能优化
- **并行处理**: 多任务并行执行，提升响应速度
- **智能缓存**: 分层缓存策略，减少重复计算
- **图像压缩**: 自动优化图像大小，节省存储空间
- **懒加载**: 按需加载组件，优化启动速度

## 项目结构

```
weiqi-training-platform/
├── app.js                 # 应用入口文件
├── app.json               # 应用配置文件
├── app.wxss               # 全局样式文件
├── tsconfig.json          # TypeScript配置
├── package.json           # 项目依赖配置
├── .eslintrc.js          # ESLint配置
├── .prettierrc           # Prettier配置
├── pages/                # 页面目录
│   ├── index/            # 首页
│   ├── camera-analysis/  # 拍照识别页面
│   ├── history/          # 历史记录页面
│   └── settings/         # 设置页面
├── components/           # 组件目录
│   └── go-board/         # 围棋棋盘组件
├── store/                # 状态管理
│   └── index.ts          # MobX store配置
├── utils/                # 工具函数
│   ├── request.ts        # 网络请求封装
│   ├── storage.ts        # 本地存储管理
│   ├── permission.ts     # 权限管理
│   ├── image-processor.ts # 图像处理
│   └── board-utils.ts    # 棋盘工具函数
└── types/                # 类型定义
    ├── wx.d.ts           # 微信API类型
    └── global.d.ts       # 全局类型定义
```

## 开发指南

### 环境要求
- 微信开发者工具 1.06.0+
- Node.js 16.0+
- TypeScript 4.5+

### 安装依赖
```bash
npm install
```

### 开发调试
1. 使用微信开发者工具打开项目
2. 在工具中预览和调试
3. 真机调试需要配置合法域名

### 代码规范
- 使用 TypeScript 进行类型安全开发
- 遵循 ESLint 规则
- 使用 Prettier 格式化代码
- 组件采用函数式编程风格

## 核心模块详解

### 1. 拍照识别模块 (camera-analysis)

**功能特点:**
- 相机权限自动检测和申请
- 实时拍照和图像预览
- 智能棋盘边界检测
- 棋子位置精确识别
- 多种棋盘尺寸支持

**技术实现:**
```typescript
// 图像处理核心逻辑
class ImageProcessor {
  static async processBoardImage(imagePath: string): Promise<BoardPosition[]>
  static async validateBoardImage(imagePath: string): Promise<boolean>
  static async analyzeBoard(boardPositions: BoardPosition[]): Promise<APIResponse>
}
```

### 2. 围棋棋盘组件 (go-board)

**功能特点:**
- Canvas绘制高性能棋盘
- 支持19/13/9路棋盘
- 星位标记和坐标显示
- 棋子交互和动画效果
- AI分析结果可视化

**使用方式:**
```xml
<go-board 
  board-size="{{19}}"
  stones="{{boardData}}"
  analysis-result="{{analysisResult}}"
  editable="{{false}}"
/>
```

### 3. 状态管理 (MobX Store)

**Store结构:**
- **userStore**: 用户信息和设置
- **evaluationStore**: 分析结果和历史
- **settingsStore**: 应用配置
- **appStore**: 应用状态

**使用示例:**
```typescript
// 页面中使用store
Page({
  behaviors: [createStoreBehavior()],
  
  onLoad() {
    this.storeBindings = storeBindings(this, {
      store: pageStore,
      fields: ['evaluationStore'],
      actions: []
    });
  }
});
```

## API接口设计

### 图像识别接口
```typescript
POST /api/analyze/image
Content-Type: multipart/form-data

Request:
- image: File (棋盘图像)
- boardSize: number (棋盘尺寸)

Response:
{
  "success": boolean,
  "data": {
    "boardPositions": BoardPosition[],
    "confidence": number
  }
}
```

### AI分析接口
```typescript
POST /api/analyze/board
Content-Type: application/json

Request:
{
  "boardPositions": BoardPosition[],
  "gameInfo": {
    "komi": number,
    "handicap": number
  }
}

Response:
{
  "success": boolean,
  "data": {
    "score": number,
    "bestMove": { x: number, y: number },
    "analysis": string,
    "confidence": number
  }
}
```

## 部署说明

### 小程序发布
1. 在微信公众平台配置服务器域名
2. 上传代码到微信后台
3. 提交审核并发布

### 服务端部署
1. 配置HTTPS证书
2. 部署AI分析服务
3. 配置图像存储服务
4. 设置监控和日志

## 开发计划

### 第二期功能 (计划中)
- [ ] 棋谱导入导出
- [ ] 在线对弈功能
- [ ] 学习模式和题库
- [ ] 社交分享功能
- [ ] 个人成长报告

### 第三期功能 (规划中)
- [ ] 实时语音解说
- [ ] AR增强现实
- [ ] 多人协作分析
- [ ] 专业教练系统

## 贡献指南

欢迎提交Issue和Pull Request来改进项目！

### 提交规范
- 使用语义化的commit message
- 确保代码通过ESLint检查
- 添加必要的单元测试
- 更新相关文档

## 许可证

MIT License

## 联系方式

如有问题或建议，请通过以下方式联系：
- 项目Issues: [GitHub Issues](https://github.com/your-repo/issues)
- 邮箱: your-email@example.com

---

**棋迹成长中心** - 让AI助力围棋学习，记录每一步成长轨迹！