# 图标文件说明

由于无法直接创建二进制图片文件，这里提供图标的规格要求和建议：

## TabBar 图标规格

### 尺寸要求
- **普通状态图标**: 81px × 81px
- **选中状态图标**: 81px × 81px
- **格式**: PNG格式，支持透明背景
- **颜色**: 普通状态建议使用灰色 (#666666)，选中状态使用主题色 (#2E8B57)

### 需要的图标文件

1. **首页图标**
   - `home.png` - 房子图标（普通状态）
   - `home-active.png` - 房子图标（选中状态）

2. **拍照分析图标**
   - `camera.png` - 相机图标（普通状态）
   - `camera-active.png` - 相机图标（选中状态）

3. **水平评测图标**
   - `assessment.png` - 评测图标（普通状态）
   - `assessment-active.png` - 评测图标（选中状态）

4. **评测记录图标**
   - `history.png` - 历史记录图标（普通状态）
   - `history-active.png` - 历史记录图标（选中状态）

5. **个人中心图标**
   - `profile.png` - 用户图标（普通状态）
   - `profile-active.png` - 用户图标（选中状态）

## 其他图标需求

### 功能图标 (32px × 32px)
- `search.png` - 搜索图标
- `filter.png` - 筛选图标
- `arrow-right.png` - 右箭头
- `check.png` - 勾选图标
- `close.png` - 关闭图标

### 状态图标 (24px × 24px)
- `loading.gif` - 加载动画
- `empty-history.png` - 空状态图标
- `mistake.png` - 失误图标
- `strength.png` - 优势图标
- `suggestion.png` - 建议图标

### 分享图标 (200px × 200px)
- `share-evaluation.png` - 评测分享图
- `share-history.png` - 历史分享图
- `share-profile.png` - 个人资料分享图

## 图标设计建议

1. **风格统一**: 采用线性图标风格，简洁明了
2. **围棋主题**: 可以融入围棋元素，如棋盘、棋子等
3. **色彩搭配**: 主要使用项目主题色 #2E8B57 和灰色 #666666
4. **清晰度**: 确保在小尺寸下依然清晰可辨

## 临时解决方案

当前app.json已配置为纯文字标签，无需图标文件即可正常运行。
如需添加图标，请按照上述规格准备图片文件并放置在 `/images/` 目录下，
然后在app.json中恢复iconPath和selectedIconPath配置。

## 图标资源推荐

- **Iconfont**: https://www.iconfont.cn/
- **Feather Icons**: https://feathericons.com/
- **Material Icons**: https://material.io/icons/
- **Ant Design Icons**: https://ant.design/components/icon/