/** 公开源站（canonical / OG / sitemap）。构建与部署用 NUXT_PUBLIC_SITE_ORIGIN 覆盖。 */
export const SITE_NAME = 'Yinyue'
export const SITE_NAME_CN = '音域'
export const SITE_TAGLINE = '在线乐器'
export const SITE_DESCRIPTION =
  '没有乐器也能弹琴打鼓。Yinyue 提供逼真采样的在线钢琴、架子鼓、吉他、贝斯、小提琴、唢呐等虚拟乐器，另有真琴麦克风调音器，浏览器即用。'

export const DEFAULT_SITE_ORIGIN = 'https://hxl888.github.io/yinyue'

export const DEFAULT_SEO_KEYWORDS =
  '在线钢琴,在线架子鼓,虚拟乐器,在线吉他,在线唢呐,在线小提琴,在线贝斯,在线调音器,吉他调音器,网页乐器,Tone.js,Yinyue,音域'

/** 路由表（sitemap / 预渲染 / 推送共用） */
export const SEO_ROUTES = [
  { path: '/', priority: '1.0', changefreq: 'weekly' as const },
  { path: '/piano', priority: '0.9', changefreq: 'monthly' as const },
  { path: '/drums', priority: '0.9', changefreq: 'monthly' as const },
  { path: '/tuner', priority: '0.9', changefreq: 'monthly' as const },
  { path: '/guitar', priority: '0.8', changefreq: 'monthly' as const },
  { path: '/bass', priority: '0.8', changefreq: 'monthly' as const },
  { path: '/violin', priority: '0.8', changefreq: 'monthly' as const },
  { path: '/suona', priority: '0.8', changefreq: 'monthly' as const },
] as const

export function normalizeOrigin(origin: string) {
  return origin.replace(/\/$/, '')
}

export function joinSitePath(origin: string, path = '/') {
  const base = normalizeOrigin(origin)
  if (!path || path === '/') return `${base}/`
  return `${base}${path.startsWith('/') ? path : `/${path}`}`
}
