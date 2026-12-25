#!/usr/bin/env node
/**
 * 按 SITE_ORIGIN / NUXT_PUBLIC_SITE_ORIGIN 生成 public/sitemap.xml 与 robots.txt
 *
 *   node scripts/generate-seo.mjs
 *   SITE_ORIGIN=https://hxl888.github.io/yinyue node scripts/generate-seo.mjs
 */
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const DEFAULT_ORIGIN = 'https://hxl888.github.io/yinyue'
const origin = (
  process.env.SITE_ORIGIN ||
  process.env.NUXT_PUBLIC_SITE_ORIGIN ||
  DEFAULT_ORIGIN
).replace(/\/$/, '')
const today = new Date().toISOString().slice(0, 10)

const routes = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/piano', priority: '0.9', changefreq: 'monthly' },
  { path: '/drums', priority: '0.9', changefreq: 'monthly' },
  { path: '/tuner', priority: '0.9', changefreq: 'monthly' },
  { path: '/guitar', priority: '0.8', changefreq: 'monthly' },
  { path: '/bass', priority: '0.8', changefreq: 'monthly' },
  { path: '/violin', priority: '0.8', changefreq: 'monthly' },
  { path: '/suona', priority: '0.8', changefreq: 'monthly' },
]

function loc(path) {
  if (!path || path === '/') return `${origin}/`
  return `${origin}${path.startsWith('/') ? path : `/${path}`}`
}

const body = routes
  .map(
    (r) => `  <url>
    <loc>${loc(r.path)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`,
  )
  .join('\n')

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`

writeFileSync(join(root, 'public/sitemap.xml'), sitemap, 'utf8')
console.log(`Wrote ${routes.length} URLs → public/sitemap.xml (origin=${origin})`)

const robots = `User-agent: *
Allow: /

# GitHub Pages 历史上曾对百度 UA 返回 403；百度收录请另部署可访问源站并改 SITE_ORIGIN。
Sitemap: ${origin}/sitemap.xml
`

writeFileSync(join(root, 'public/robots.txt'), robots, 'utf8')
console.log(`Wrote robots.txt Sitemap → ${origin}/sitemap.xml`)
