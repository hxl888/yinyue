import {
  DEFAULT_SEO_KEYWORDS,
  DEFAULT_SITE_ORIGIN,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_NAME_CN,
  joinSitePath,
  normalizeOrigin,
} from '~/utils/site'

export interface PageSeoOptions {
  title: string
  description: string
  /** 相对路径，如 /piano；默认当前路由 */
  path?: string
  keywords?: string
  ogTitle?: string
  ogDescription?: string
  image?: string
  noindex?: boolean
  /** 额外 JSON-LD（首页 WebApplication 等） */
  jsonLd?: Record<string, unknown> | Record<string, unknown>[]
  breadcrumbs?: { name: string; path: string }[]
}

function siteOrigin() {
  const config = useRuntimeConfig()
  const fromEnv = (config.public.siteOrigin as string | undefined)?.trim()
  return normalizeOrigin(fromEnv || DEFAULT_SITE_ORIGIN)
}

/**
 * SITE_ORIGIN 已含挂载子路径（如 …/yinyue），路由与 public 资源都相对该源站拼接，
 * 勿再叠 NUXT_APP_baseURL，否则会变成 /yinyue/yinyue/…
 */
function absolute(path: string) {
  return joinSitePath(siteOrigin(), path)
}

function assetUrl(file: string) {
  return absolute(`/${file.replace(/^\//, '')}`)
}

/** 统一写入 title / description / canonical / OG / Twitter / JSON-LD */
export function usePageSeo(opts: PageSeoOptions) {
  const route = useRoute()
  const path = opts.path ?? route.path
  const url = absolute(path === '' ? '/' : path)
  const description = opts.description.trim() || SITE_DESCRIPTION
  const title = opts.title.trim()
  const ogTitle = (opts.ogTitle || title).trim()
  const ogDescription = (opts.ogDescription || description).trim()
  const image = opts.image || assetUrl('og-cover.svg')
  const keywords = opts.keywords === undefined ? DEFAULT_SEO_KEYWORDS : opts.keywords.trim()

  useSeoMeta({
    title,
    description,
    keywords: keywords || undefined,
    author: `${SITE_NAME_CN} ${SITE_NAME}`,
    robots: opts.noindex ? 'noindex,nofollow' : 'index,follow,max-image-preview:large',
    ogType: 'website',
    ogSiteName: SITE_NAME,
    ogTitle,
    ogDescription,
    ogUrl: url,
    ogImage: image,
    ogLocale: 'zh_CN',
    twitterCard: 'summary_large_image',
    twitterTitle: ogTitle,
    twitterDescription: ogDescription,
    twitterImage: image,
  })

  const pageLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description,
    url,
    inLanguage: 'zh-CN',
    isPartOf: {
      '@type': 'WebSite',
      name: SITE_NAME,
      alternateName: SITE_NAME_CN,
      url: absolute('/'),
    },
  }

  if (opts.breadcrumbs?.length) {
    pageLd.breadcrumb = {
      '@type': 'BreadcrumbList',
      itemListElement: opts.breadcrumbs.map((item, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: item.name,
        item: absolute(item.path),
      })),
    }
  }

  const jsonLd = opts.jsonLd ?? pageLd

  useHead({
    link: [{ rel: 'canonical', href: url }],
    script: [
      {
        type: 'application/ld+json',
        children: JSON.stringify(jsonLd),
      },
    ],
  })
}
