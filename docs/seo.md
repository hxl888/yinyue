# 搜索引擎收录与 SEO

## 线上地址

| 环境 | 地址 | 说明 |
|------|------|------|
| GitHub Pages | https://hxl888.github.io/yinyue/ | 当前主推；Google / Bing 友好 |

> 百度对 `github.io` 抓取不稳定（历史上百度 UA 常 403）。若要进百度，需另部署可公网访问的源站，并用该地址覆盖 `SITE_ORIGIN`。

## 站内已做的技术优化

- `nuxt generate` 预渲染首页、全部乐器页（含唢呐）与调音器页
- 构建前按 `SITE_ORIGIN` / `NUXT_PUBLIC_SITE_ORIGIN` 生成绝对地址 `sitemap.xml` + `robots.txt`
- 每页 `canonical` / Open Graph / Twitter Card / keywords / robots
- 首页 JSON-LD：`WebApplication`；乐器 / 调音器页：`WebPage` + `BreadcrumbList`
- 社交预览图：`public/og-cover.svg`（部分平台更认 PNG，可自行导出同名 `og-cover.png` 后改 composable）

## 构建

```bash
# 默认源站：https://hxl888.github.io/yinyue
npm run generate

# Pages 子路径包
npm run generate:pages

# 自定义源站
SITE_ORIGIN=https://example.com/yinyue NUXT_APP_BASE_URL=/yinyue/ npm run generate
```

部署 Pages：

```bash
npm run deploy:pages
```

## 主动推送（可选）

```bash
npm run seo:submit
BAIDU_PUSH_TOKEN=你的token npm run seo:submit
```

IndexNow 需先换成真实密钥：改 `scripts/submit-seo.mjs` 里的 `INDEXNOW_KEY`，并在 `public/` 放同名 `{key}.txt`。

## 你需要手动做的（一次）

### 1. Google Search Console

1. https://search.google.com/search-console → 添加 `https://hxl888.github.io/yinyue/`
2. 验证后提交 sitemap：`https://hxl888.github.io/yinyue/sitemap.xml`

检查：

```text
site:hxl888.github.io/yinyue
```

### 2. Bing Webmaster（可选）

https://www.bing.com/webmasters → 添加站点并提交同一 sitemap。

### 3. 百度（若有独立服务器站）

以可被百度抓取的源站为主提交；不要只指望 `github.io`。

## 常见问题

**sitemap 里还是相对路径？**  
请先跑 `npm run seo:generate` 或任意 `generate`/`build`（含 `pre*` 钩子）。

**两套地址会不会重复收录？**  
每套构建的 `canonical` / `sitemap` 都指向当前 `SITE_ORIGIN`。主推一个域名时，把另一端 301 过去即可。
