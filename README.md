# Yinyue · 音域

浏览器里的在线乐器工作室：钢琴、架子鼓、木吉他、电贝斯、小提琴。

## 技术选型

- **Nuxt 3（Vue 3）**：落地页 / 乐器页可 SSR 或 `nuxt generate` 预渲染，利于 SEO；演奏逻辑仅在客户端启动 Web Audio。
- **Tone.js**：多样本 `Sampler` + 鼓组 `Players`，音色尽量贴近真实乐器。
- 纯 **Vue 3 + Vite SPA** 交互也可以，但对搜索引擎与链接预览不够友好，故未采用。

## 开发

需要 Node.js 20+（推荐 22）。

```bash
npm install
npm run dev
```

## 构建（静态 SEO）

```bash
npm run generate
```

产物在 `.output/public`，可部署到任意静态托管。

## 采样致谢

采样文件已下载到 `public/samples/`，本地加载更稳定（不依赖外网 CDN）。

- 钢琴 / 吉他 / 贝斯 / 小提琴：[nbrosowsky/tonejs-instruments](https://github.com/nbrosowsky/tonejs-instruments)（CC-BY 3.0）
- 架子鼓：[Tone.js audio drum-samples](https://github.com/Tonejs/audio)
