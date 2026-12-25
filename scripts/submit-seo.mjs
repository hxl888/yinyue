#!/usr/bin/env node
/**
 * 主动通知搜索引擎（无需登录的部分）：
 * 1) IndexNow → Bing 等（需 public/{key}.txt 与站长平台登记）
 * 2) 若设 BAIDU_PUSH_TOKEN → 百度普通收录 API
 *
 *   node scripts/submit-seo.mjs
 *   ORIGIN=https://hxl888.github.io/yinyue node scripts/submit-seo.mjs
 *   BAIDU_PUSH_TOKEN=xxx node scripts/submit-seo.mjs
 */
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
/** 与 public/{INDEXNOW_KEY}.txt 文件名一致；部署后可在 Bing 登记 */
const INDEXNOW_KEY = 'yinyue-indexnow-key-replace-me'

const origins = [
  ...(process.env.ORIGIN ? [process.env.ORIGIN.replace(/\/$/, '')] : []),
  'https://hxl888.github.io/yinyue',
].filter((v, i, a) => a.indexOf(v) === i)

const corePaths = ['/', '/piano', '/drums', '/tuner', '/guitar', '/bass', '/violin', '/suona']

function urlsFor(origin) {
  const sitemapPath = join(root, 'public/sitemap.xml')
  if (existsSync(sitemapPath) && process.env.USE_SITEMAP === '1') {
    const xml = readFileSync(sitemapPath, 'utf8')
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
    const mine = locs.filter((u) => u.startsWith(origin))
    if (mine.length) return mine
  }
  return corePaths.map((p) => (p === '/' ? `${origin}/` : `${origin}${p}`))
}

async function postJson(url, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(body),
  })
  const text = await res.text()
  return { status: res.status, text: text.slice(0, 500) }
}

async function submitIndexNow(origin) {
  const keyFile = join(root, `public/${INDEXNOW_KEY}.txt`)
  if (!existsSync(keyFile) || INDEXNOW_KEY.includes('replace-me')) {
    console.log(`\n[IndexNow] skip ${origin}（请先把 public/${INDEXNOW_KEY}.txt 换成真实密钥并同步改本脚本常量）`)
    return
  }
  const host = new URL(origin).host
  const urlList = urlsFor(origin)
  console.log(`\n[IndexNow] ${origin} (${urlList.length} urls)`)
  for (const endpoint of ['https://api.indexnow.org/indexnow', 'https://www.bing.com/indexnow']) {
    try {
      const r = await postJson(endpoint, {
        host,
        key: INDEXNOW_KEY,
        keyLocation: `${origin}/${INDEXNOW_KEY}.txt`,
        urlList,
      })
      console.log(`  ${endpoint} → ${r.status} ${r.text || '(ok)'}`)
    } catch (err) {
      console.log(`  ${endpoint} → ERROR ${err instanceof Error ? err.message : err}`)
    }
  }
}

async function submitBaidu(origin) {
  const token = (process.env.BAIDU_PUSH_TOKEN || '').trim()
  if (!token) {
    console.log(`\n[Baidu] skip ${origin}（未设 BAIDU_PUSH_TOKEN）`)
    return
  }
  const host = new URL(origin).host
  const urlList = urlsFor(origin)
  const api = `http://data.zz.baidu.com/urls?site=${encodeURIComponent(origin)}&token=${encodeURIComponent(token)}`
  console.log(`\n[Baidu] ${origin} (${urlList.length} urls)`)
  try {
    const res = await fetch(api, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: urlList.join('\n'),
    })
    const text = await res.text()
    console.log(`  ${host} → ${res.status} ${text.slice(0, 500)}`)
  } catch (err) {
    console.log(`  ${host} → ERROR ${err instanceof Error ? err.message : err}`)
  }
}

async function pingSitemap(origin) {
  const sitemap = `${origin}/sitemap.xml`
  console.log(`\n[Sitemap ping] ${sitemap}`)
  for (const url of [
    `https://www.google.com/ping?sitemap=${encodeURIComponent(sitemap)}`,
    `https://www.bing.com/ping?sitemap=${encodeURIComponent(sitemap)}`,
  ]) {
    try {
      const res = await fetch(url)
      console.log(`  ${url.split('?')[0]} → ${res.status}`)
    } catch (err) {
      console.log(`  ping → ERROR ${err instanceof Error ? err.message : err}`)
    }
  }
}

for (const origin of origins) {
  await submitIndexNow(origin)
  await submitBaidu(origin)
  await pingSitemap(origin)
}

console.log('\nDone. Google / 百度站长平台验证与 sitemap 提交仍需账号手动操作一次，见 docs/seo.md')
