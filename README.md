# 桃桃情话站 · 3D 小可爱的土味情话

淡粉色 × 淡蓝色的土味情话网站，带一个可交互的 3D 可爱动漫卡通形象「桃桃」，会眨眼、挥手、卖萌，并把对应的土味情话放进对话气泡里。

## 功能

- **3D 动漫形象**：Three.js 程序化建模（猫耳、双马尾、水手服、漂浮爱心），支持拖拽旋转、点击再来一句、说话/眨眼/害羞/眨眼卖萌等表情动画
- **随机生成与搜索**：均直连接口，输入关键词后实时拉取并筛选命中内容并高亮展示
- **互动**：复制、浏览器中文朗读、收藏（仅收藏记录保存在 localStorage）

## 本地运行

纯静态站点，无需构建：

```bash
python -m http.server 8000
# 打开 http://localhost:8000
```

## GitHub Pages

在仓库 Settings → Pages → Build and deployment 中选择 `Deploy from a branch`，分支选 `main`、目录选 `/ (root)`，即可通过 GitHub Pages 访问。
