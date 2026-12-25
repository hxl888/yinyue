# Yinyue · 音域

浏览器里的在线乐器工作室：钢琴、架子鼓、木吉他、电贝斯、小提琴、唢呐；另有真琴麦克风调音器。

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
# GitHub Pages 子路径
npm run generate:pages
```

产物在 `.output/public`。构建前会按 `SITE_ORIGIN` / `NUXT_PUBLIC_SITE_ORIGIN` 生成绝对地址 `sitemap.xml` 与 `robots.txt`。

搜索引擎收录步骤见 [docs/seo.md](docs/seo.md)。

## 采样致谢

采样文件已下载到 `public/samples/`，本地加载更稳定（不依赖外网 CDN）。

- 钢琴 / 吉他 / 贝斯 / 小提琴：[nbrosowsky/tonejs-instruments](https://github.com/nbrosowsky/tonejs-instruments)（CC-BY 3.0）
- 架子鼓：[Tone.js audio drum-samples](https://github.com/Tonejs/audio)
- 唢呐：sn7 喜庆加性合成（高音不贴百鸟录音，避免漏进别的声）→ `sn20-*`；干声直出
