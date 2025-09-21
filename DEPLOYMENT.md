# 围棋AI评测小程序 - 部署指南

## 📋 部署前准备

### 1. 环境要求
- 微信开发者工具 1.06.0+
- 微信小程序账号（已认证）
- 服务器域名（已备案，支持HTTPS）

### 2. 账号配置
1. 登录微信公众平台 (mp.weixin.qq.com)
2. 获取小程序AppID
3. 配置服务器域名白名单
4. 设置业务域名

## 🛠️ 本地开发环境搭建

### 1. 导入项目
```bash
# 1. 打开微信开发者工具
# 2. 选择"导入项目"
# 3. 选择项目目录: weiqi-training-platform
# 4. 填入AppID（测试可使用测试号）
```

### 2. 项目配置
```javascript
// 修改 project.config.json 中的 appid
{
  "appid": "你的小程序AppID",
  "projectname": "weiqi-ai-evaluator"
}
```

### 3. API配置
```javascript
// 修改 utils/request.js 中的API地址
const API_BASE = 'https://your-api-domain.com/v1'
```

## 🔧 图标资源配置

### 当前状态
- 项目已配置为纯文字TabBar，无需图标即可运行
- 如需添加图标，请参考 `/images/README.md` 中的规格要求

### 添加图标步骤
1. 按照规格准备图标文件
2. 将图标放置在 `/images/` 目录下
3. 修改 `app.json` 恢复 iconPath 配置：

```json
{
  "pagePath": "pages/home/index",
  "text": "首页",
  "iconPath": "images/home.png",
  "selectedIconPath": "images/home-active.png"
}
```

## 🚀 发布部署流程

### 1. 代码检查
```bash
# 检查代码规范
npm run lint

# 运行测试
npm run test

# 构建项目
npm run build
```

### 2. 上传代码
1. 在微信开发者工具中点击"上传"
2. 填写版本号和项目备注
3. 确认上传

### 3. 提交审核
1. 登录微信公众平台
2. 进入"版本管理"
3. 提交审核并填写审核信息

### 4. 发布上线
1. 审核通过后点击"发布"
2. 确认发布版本

## 🔒 安全配置

### 1. 域名配置
在微信公众平台配置以下域名：

**request合法域名:**
```
https://your-api-domain.com
```

**uploadFile合法域名:**
```
https://your-upload-domain.com
```

**downloadFile合法域名:**
```
https://your-cdn-domain.com
```

### 2. 业务域名
```
https://your-business-domain.com
```

## 📊 性能优化

### 1. 代码优化
- 启用代码压缩
- 移除未使用的代码
- 优化图片资源

### 2. 网络优化
- 启用请求缓存
- 使用CDN加速
- 压缩API响应

### 3. 用户体验优化
- 添加加载状态
- 优化页面切换动画
- 实现离线缓存

## 🐛 常见问题解决

### 1. 图标不显示
**问题**: TabBar图标显示异常
**解决**: 
- 检查图标文件是否存在
- 确认图标尺寸符合要求（81px × 81px）
- 当前版本使用纯文字TabBar，无此问题

### 2. 网络请求失败
**问题**: API请求被拦截
**解决**:
- 检查域名是否在白名单中
- 确认HTTPS证书有效
- 检查网络权限配置

### 3. 页面跳转异常
**问题**: 页面路径错误
**解决**:
- 检查页面路径是否正确
- 确认页面已在app.json中注册
- 检查页面文件是否存在

## 📈 监控和维护

### 1. 性能监控
- 使用微信小程序后台查看性能数据
- 监控API响应时间
- 关注用户反馈

### 2. 错误监控
- 配置错误日志收集
- 定期检查错误报告
- 及时修复问题

### 3. 版本更新
- 制定版本发布计划
- 做好向后兼容
- 通知用户重要更新

## 📞 技术支持

如遇到部署问题，请联系技术团队：
- 邮箱: tech-support@example.com
- 微信群: 围棋AI评测技术交流群

---

**部署成功后，您的围棋AI评测小程序就可以为用户提供专业的围棋分析服务了！** 🎯