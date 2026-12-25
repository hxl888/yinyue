// https://nuxt.com/docs/api/configuration/nuxt-config
// Pages 子路径：NUXT_APP_BASE_URL=/yinyue/ nuxt generate
// SEO 源站：NUXT_PUBLIC_SITE_ORIGIN=https://hxl888.github.io/yinyue
const baseURL = process.env.NUXT_APP_BASE_URL || '/'
const siteOrigin = (
  process.env.NUXT_PUBLIC_SITE_ORIGIN ||
  process.env.SITE_ORIGIN ||
  'https://hxl888.github.io/yinyue'
).replace(/\/$/, '')

export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',

  runtimeConfig: {
    public: {
      siteOrigin,
    },
  },

  app: {
    baseURL,
    head: {
      htmlAttrs: { lang: 'zh-CN' },
      title: 'Yinyue · 在线乐器',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        {
          name: 'description',
          content:
            '没有乐器也能弹琴打鼓。Yinyue 提供逼真采样的在线钢琴、架子鼓、吉他、贝斯、小提琴、唢呐等虚拟乐器，另有真琴麦克风调音器，浏览器即用。',
        },
        {
          name: 'keywords',
          content:
            '在线钢琴,在线架子鼓,虚拟乐器,在线吉他,在线唢呐,在线调音器,吉他调音器,网页乐器,Tone.js',
        },
        { name: 'robots', content: 'index,follow,max-image-preview:large' },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: 'Yinyue' },
        { property: 'og:title', content: 'Yinyue · 在线乐器' },
        {
          property: 'og:description',
          content: '没有乐器也能弹一首曲子；真琴也能开麦调音。逼真采样，打开网页就能玩。',
        },
        { property: 'og:url', content: `${siteOrigin}/` },
        { property: 'og:image', content: `${siteOrigin}/og-cover.svg` },
        { property: 'og:locale', content: 'zh_CN' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:image', content: `${siteOrigin}/og-cover.svg` },
        { name: 'theme-color', content: '#1c2a24' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: `${baseURL}favicon.svg`.replace(/\/{2,}/g, '/') },
        { rel: 'canonical', href: `${siteOrigin}/` },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,700&family=Sora:wght@400;500;600&display=swap',
        },
      ],
    },
  },

  css: ['~/assets/css/main.css'],

  // LAN access: phone / other PC via http://<本机IP>:3000
  // (default is 127.0.0.1 only — 10.x / 192.168.x will fail to open)
  devServer: {
    host: '0.0.0.0',
    port: 3000,
  },

  // Cut file-watch pressure (samples stay in public/; only skip watching)
  vite: {
    server: {
      host: true,
      watch: {
        ignored: ['**/public/samples/**', '**/.output/**', '**/dist/**'],
      },
    },
  },

  nitro: {
    prerender: {
      routes: ['/', '/piano', '/drums', '/tuner', '/guitar', '/bass', '/violin', '/suona'],
      crawlLinks: true,
    },
  },

  devtools: { enabled: false },
})
