/**
 * 页脚访问统计（Vercount）
 * 虚拟 host 与经盘 / 片刻 / 方寸隔离，同域子路径不串数。
 */
const API = 'https://events.vercount.one/api/v2/log'
/** 音域独立桶 — 勿与 jingpan.hxl888.stats / pianke.hxl888.stats 共用 */
const STATS_HOST = 'yinyue.hxl888.stats'
const UV_COOKIE_PREFIX = 'yy_vercount_uv_'
const cacheKey = () =>
  `yy_visit_count_${(typeof location !== 'undefined' && location.host) || 'unknown'}`

export interface VisitCount {
  sitePv: number
  siteUv: number
  pagePv: number
}

/** localhost 在 Vercount 上是全球共用桶，会显示脏数据，本地直接关闭 */
export function isVisitCountHost(): boolean {
  if (typeof location === 'undefined') return false
  const host = location.hostname
  if (!host) return false
  if (host === 'localhost' || host === '127.0.0.1' || host === '::1') return false
  if (host.endsWith('.local')) return false
  return location.protocol === 'http:' || location.protocol === 'https:'
}

function cookieName(): string {
  const host = (typeof location !== 'undefined' && location.host) || 'unknown-host'
  return `${UV_COOKIE_PREFIX}${host.replace(/[^a-zA-Z0-9_-]/g, '_')}`
}

/** 站点根路径：/yinyue/... → /...，便于 Pages 与 VPS 汇总 */
function sitePath(): string {
  const path = (typeof location !== 'undefined' && location.pathname) || '/'
  const stripped = path.replace(/^\/yinyue(?=\/|$)/, '') || '/'
  return stripped.startsWith('/') ? stripped : `/${stripped}`
}

function statsUrl(): string {
  const search = (typeof location !== 'undefined' && location.search) || ''
  return `https://${STATS_HOST}${sitePath()}${search}`
}

function cookiePath(): string {
  const path = (typeof location !== 'undefined' && location.pathname) || '/'
  return path === '/yinyue' || path.startsWith('/yinyue/') ? '/yinyue' : '/'
}

function hasUvCookie(): boolean {
  if (typeof document === 'undefined') return false
  const name = cookieName()
  return document.cookie.split('; ').some((c) => c.startsWith(`${name}=`))
}

function markUvCookie(): void {
  if (typeof document === 'undefined') return
  document.cookie = `${cookieName()}=1; path=${cookiePath()}; max-age=31536000; samesite=lax`
}

function parsePayload(raw: unknown): VisitCount | null {
  if (!raw || typeof raw !== 'object') return null
  const obj = raw as Record<string, unknown>
  const data =
    obj.status === 'success' || obj.status === 'error'
      ? ((obj.data as Record<string, unknown> | undefined) ?? {})
      : obj
  const sitePv = Number(data.site_pv ?? 0)
  const siteUv = Number(data.site_uv ?? 0)
  const pagePv = Number(data.page_pv ?? 0)
  if (!Number.isFinite(sitePv) && !Number.isFinite(siteUv)) return null
  return {
    sitePv: Number.isFinite(sitePv) ? sitePv : 0,
    siteUv: Number.isFinite(siteUv) ? siteUv : 0,
    pagePv: Number.isFinite(pagePv) ? pagePv : 0,
  }
}

function readCache(): VisitCount | null {
  try {
    localStorage.removeItem('visitorCountData')
    const raw = localStorage.getItem(cacheKey())
    return raw ? parsePayload(JSON.parse(raw)) : null
  } catch {
    return null
  }
}

function writeCache(v: VisitCount): void {
  try {
    localStorage.setItem(
      cacheKey(),
      JSON.stringify({
        site_pv: v.sitePv,
        site_uv: v.siteUv,
        page_pv: v.pagePv,
      }),
    )
  } catch {
    /* ignore quota */
  }
}

async function fetchCount(): Promise<VisitCount | null> {
  if (!isVisitCountHost()) return null
  const isNewUv = !hasUvCookie()
  if (isNewUv) markUvCookie()

  const ctrl = new AbortController()
  const timer = window.setTimeout(() => ctrl.abort(), 5000)
  try {
    const res = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: statsUrl(), isNewUv }),
      signal: ctrl.signal,
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return parsePayload(await res.json())
  } catch {
    return null
  } finally {
    window.clearTimeout(timer)
  }
}

/** 页脚访问统计；仅非 localhost 的线上域名 */
export function useVisitCount() {
  const siteUv = ref<number | null>(null)
  const sitePv = ref<number | null>(null)
  const ready = ref(false)
  const failed = ref(false)
  const enabled = ref(false)

  const format = (n: number | null) => {
    if (n == null) return '—'
    return n.toLocaleString('zh-Hans')
  }

  onMounted(() => {
    enabled.value = isVisitCountHost()
    if (!enabled.value) {
      failed.value = true
      return
    }

    const cached = readCache()
    if (cached) {
      siteUv.value = cached.siteUv
      sitePv.value = cached.sitePv
      ready.value = true
    }

    void fetchCount().then((v) => {
      if (v) {
        siteUv.value = v.siteUv
        sitePv.value = v.sitePv
        writeCache(v)
        ready.value = true
        failed.value = false
        return
      }
      if (!cached) failed.value = true
    })
  })

  return { siteUv, sitePv, ready, failed, enabled, format }
}
