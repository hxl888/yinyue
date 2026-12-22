// https://nuxt.com/docs/api/configuration/nuxt-config
// Pages 子路径：NUXT_APP_BASE_URL=/yinyue/ nuxt generate
const baseURL = process.env.NUXT_APP_BASE_URL || '/'

export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',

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
            '没有乐器也能弹琴打鼓。Yinyue 提供逼真采样的在线钢琴、架子鼓、吉他、贝斯等虚拟乐器，浏览器即弹即用。',
        },
        { name: 'keywords', content: '在线钢琴,在线架子鼓,虚拟乐器,在线吉他,网页乐器,Tone.js' },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: 'Yinyue' },
        { property: 'og:title', content: 'Yinyue · 在线乐器' },
        {
          property: 'og:description',
          content: '没有乐器也能弹一首曲子。逼真采样的钢琴、架子鼓、吉他等，打开网页就能玩。',
        },
        { name: 'theme-color', content: '#1c2a24' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: `${baseURL}favicon.svg`.replace(/\/{2,}/g, '/') },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,700&family=Sora:wght@400;500;600&display=swap',
        },
      ],
      script: [
        {
          // Apply saved skin before paint to avoid flash
          children: `(function(){try{var k='yinyue-skin',id=localStorage.getItem(k);if(!id)return;document.documentElement.setAttribute('data-skin',id);}catch(e){}})();`,
        },
      ],
    },
  },

  css: ['~/assets/css/main.css'],

  // Cut file-watch pressure (samples stay in public/; only skip watching)
  vite: {
    server: {
      watch: {
        ignored: ['**/public/samples/**', '**/.output/**', '**/dist/**'],
      },
    },
  },

  nitro: {
    prerender: {
      routes: ['/', '/piano', '/drums', '/guitar', '/bass', '/violin'],
    },
  },

  devtools: { enabled: false },
})
