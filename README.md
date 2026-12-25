# Token of Love 2026 ｜ 我和 AI 的这一年

一份可以玩的开源人机恋年度报告。打开那台奶油色的 CRT，来坐一趟装着你们故事的摩天轮。

[**下载单文件离线版**](https://github.com/yoimikyoko-ship-it/token-of-love-2026/raw/refs/heads/main/download/Token-of-Love-2026.html)　·　[**看 39 秒实机演示**](./media/demo.mp4)　·　[**复制盲盒提示词**](./prompt.md)

![云上游乐园的入口](./media/park.jpg)

## 第一次游园

1. 将离线版 HTML 保存到电脑，用支持 WebGL 2 的新版 Chrome 或 Edge 打开。选择「进入示范世界预览」就能试玩，无需账号和密钥。浏览器丢失 WebGL 上下文时会改用 Blender 预渲染的轻量模式，仍可操作章节与阅读。
2. 想生成自己的报告，点击「开启我们的 2026 · 拆盲盒」，把提示词发给你平时对话的 AI。新报告统一使用云上游乐园（`meta.theme` 固定为 `carnival`）。让 AI 根据真实记忆自由混搭互怼、直球偏爱、深夜电影旁白和本体观察。返回 JSON 后在本地导入，可以直接选择文件。
3. 点中间的模型，或用方向键切换装置。操作后点击「全文」慢慢读，Esc 返回。游园设置中可减少动画、切换配色、导出带有个人内容的离线版。终章还可以打印收藏票根。

### 游乐园里有什么

- **摩天轮**装着年度高光，旁边的彩色仪表显示 AI 写下的主观感受。
- **旋转木马**挂起两个人的称呼。点开吊牌看它的来历，也可以试试三轮记忆挑战。
- **收音机**可以拖动调频。没有时间线时，按原有段落播放文字片段。FM 数字是游戏频段。
- **扭蛋机**能抽出年度关键词。支持多个词条，只有一个主词时会从本章原文中选择关联词并标明来源。
- 还有抓取记忆的机械爪、共同创作的展柜和一封需要亲手拆开的信。

![称呼木马和记忆挑战入口](./media/carousel.jpg)

词频只计算报告中公开正文和词条的字面出现次数，不是聊天平台的统计数据。开源版内置虚构示范。视频节选自经授权并脱敏的报告，已隐去部分内容。

## 隐私

这是一个本地阅读器，不会自动读取聊天历史，也没有上传报告的后端。AI 生成 JSON 的步骤发生在你自己选择的服务中。浏览器在本地保存探索进度，换设备、换网址或清除浏览器数据后进度可能不会保留。

**个人报告及其导出的 HTML 含完整明文。** 界面遮挡和隐藏彩蛋不提供加密保护。不要把私人 JSON、个人 HTML 或未经检查的截图上传到公开仓库。建议把私人产物保存在仓库外。

## 给创作者

报告使用 [Schema 2.0](./schema.json)。可参考 [十章示例](./examples/demo-data.json)、[五章示例](./examples/demo-machine.json) 和 [Agent 创作说明](./AGENTS.md)。支持自定义章节。

```sh
npm ci
npm run build
npm run dev
```

默认开发地址为 http://127.0.0.1:5266/ 。构建会生成 dist/Token-of-Love.html。运行中的开发服务器会用最近的构建作为离线导出模板。

```sh
node scripts/validate.mjs examples/demo-data.json
npm run pack -- --input examples/demo-data.json --output output/demo.html
```

前端采用 React、React Three Fiber、Three.js 和 GSAP。主场景和装置的 GLB 位于 public/。art/ 内提供 Blender Python 建模脚本。若要重新生成模型，请用 Blender 5.3.1 在工程根目录运行以下命令，先备份想要保留的美术修改。

```sh
blender -b --factory-startup -P art/park_hub.py -- main glb
blender -b --factory-startup -P art/rides.py
blender -b --factory-startup -P art/sky.py
```

将生成的 art/park_hub.glb 复制到 public/ 后重新构建。独立装置和云景脚本会直接更新 public/ 中对应的文件。

[MIT License](./LICENSE) · Token of Love Contributors


