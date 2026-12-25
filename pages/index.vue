<script setup lang="ts">
import { INSTRUMENTS } from '~/utils/samples'
import { DEFAULT_SITE_ORIGIN, joinSitePath, normalizeOrigin } from '~/utils/site'

const config = useRuntimeConfig()
const origin = normalizeOrigin(
  (config.public.siteOrigin as string | undefined)?.trim() || DEFAULT_SITE_ORIGIN,
)
const homeUrl = joinSitePath(origin, '/')

usePageSeo({
  title: 'Yinyue · 在线乐器 — 没有乐器也能弹一首曲子',
  description:
    'Yinyue 提供逼真采样的在线钢琴、架子鼓、木吉他、电贝斯、小提琴与唢呐，另有真琴麦克风调音器。打开浏览器即可演奏或调弦。',
  ogTitle: 'Yinyue · 在线乐器',
  ogDescription: '没有乐器也能弹一首曲子；真琴也能开麦调音。',
  path: '/',
  jsonLd: {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Yinyue',
    alternateName: '音域',
    url: homeUrl,
    applicationCategory: 'MultimediaApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript and Web Audio',
    description: '在线虚拟乐器：钢琴、架子鼓、吉他、贝斯、小提琴、唢呐；另有真琴麦克风调音器',
    inLanguage: 'zh-CN',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'CNY' },
    featureList: [...INSTRUMENTS.map((i) => i.name), '真琴调音器'],
  },
})
</script>

<template>
  <div class="home">
    <section class="hero page">
      <div class="hero-copy">
        <h1 class="brand-hero">
          <span class="cn">音域</span>
          <span class="en">Yinyue</span>
        </h1>
        <p class="lead">没有乐器，也能弹一首曲子。</p>
        <p class="sub">真实采样的钢琴、架子鼓、吉他、唢呐等，打开网页就能玩。</p>
        <div class="cta-row">
          <NuxtLink class="cta primary" to="/piano">
            <span class="cta-full">开始弹钢琴</span>
            <span class="cta-short">弹钢琴</span>
          </NuxtLink>
          <NuxtLink class="cta tuner" to="/tuner">
            <span class="cta-full">真琴调音</span>
            <span class="cta-short">调音</span>
          </NuxtLink>
          <a class="cta ghost" href="#instruments">
            <span class="cta-full">浏览全部乐器</span>
            <span class="cta-short">全部乐器</span>
          </a>
        </div>
      </div>

      <div class="hero-visual" aria-hidden="true">
        <div class="orb orb-a" />
        <div class="orb orb-b" />
        <div class="stage-art">
          <div class="keys-strip">
            <span v-for="n in 11" :key="n" :class="{ black: [2, 4, 7, 9].includes(n) }" />
          </div>
          <div class="drum-ring" />
          <div class="string-glow" />
        </div>
      </div>
    </section>

    <section id="instruments" class="page section instruments">
      <header class="section-head">
        <h2>选一件乐器</h2>
        <p>从最想碰的那一件开始就好。</p>
      </header>

      <NuxtLink to="/tuner" class="tuner-promo">
        <div class="tuner-promo-copy">
          <span class="tuner-badge">麦克风</span>
          <strong>真琴调音器</strong>
          <span class="blurb">吉他 / 贝斯 / 小提琴 / 钢琴 / 唢呐 — 开麦听音准，不用先进演奏页。</span>
        </div>
        <span class="go">打开调音 →</span>
      </NuxtLink>

      <div class="grid">
        <NuxtLink
          v-for="(item, i) in INSTRUMENTS"
          :key="item.id"
          :to="item.path"
          class="card"
          :style="{ '--accent': item.accent, animationDelay: `${(i + 1) * 60}ms` }"
        >
          <span class="tag">{{ item.en }}</span>
          <strong>{{ item.name }}</strong>
          <span class="blurb">{{ item.blurb }}</span>
          <span class="go">进入演奏 →</span>
        </NuxtLink>
      </div>
      <p class="more-note">
        六件均有本地音色；尤克里里等随采样补上。各页「使用技巧」可看上手法。
      </p>
    </section>

    <section class="page section steps">
      <header class="section-head">
        <h2>三步开奏</h2>
        <p>不用注册，不用安装，手机电脑都能弹。</p>
      </header>
      <ol class="step-list">
        <li>
          <strong>选乐器</strong>
          <span>钢琴练旋律，架子鼓练节奏，吉他扫和弦。</span>
        </li>
        <li>
          <strong>点一下</strong>
          <span>浏览器需要一次点击唤醒音频，之后换乐器不用再点。</span>
        </li>
        <li>
          <strong>跟着示范</strong>
          <span>听上海滩等经典曲目、鼓机预设或 Em–Am–C–G，再自己上手。</span>
        </li>
      </ol>
    </section>

    <section class="page section why">
      <header class="section-head">
        <h2>为什么值得玩</h2>
        <p>更像练习真乐器，而不只是点一下出声。</p>
      </header>
      <ul class="points">
        <li>
          <strong>真实采样</strong>
          <span>钢琴、吉他、弦乐来自录制采样，听感比蜂鸣器自然得多。</span>
        </li>
        <li>
          <strong>能练节奏与指法</strong>
          <span>节拍器、鼓机、Capo、延音踏板、力度；真琴还能用调音器开麦对音。</span>
        </li>
        <li>
          <strong>即开即用</strong>
          <span>免费、免安装；还能一键录音下载，留住刚弹的灵感。</span>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.home {
  padding-bottom: 0.5rem;
}

/* ——— Hero ——— */
.hero {
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  gap: 1.75rem;
  align-items: center;
  /* 勿撑满一屏，让「选乐器」探进首屏 */
  min-height: min(58vh, 520px);
  padding-block: 1.1rem 1.35rem;
}

.hero-copy {
  animation: rise 0.7s ease both;
}

.brand-hero {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.brand-hero .cn {
  font-family: var(--font-display);
  font-size: clamp(2.85rem, 7.2vw, 4.8rem);
  line-height: 0.95;
  letter-spacing: 0.08em;
  background-image: linear-gradient(118deg, var(--ink) 18%, var(--teal) 92%);
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
}

.brand-hero .en {
  font-size: 0.82rem;
  letter-spacing: 0.3em;
  text-transform: uppercase;
  color: var(--muted);
}

.lead {
  margin: 0.85rem 0 0;
  font-size: clamp(1.08rem, 2.2vw, 1.32rem);
  font-weight: 600;
  letter-spacing: 0.01em;
}

.sub {
  margin: 0.4rem 0 0;
  max-width: 28rem;
  color: var(--muted);
  line-height: 1.55;
  font-size: 0.92rem;
}

.cta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  margin-top: 1.05rem;
}

.cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 2.3rem;
  padding: 0.48rem 0.95rem;
  border-radius: 999px;
  font-size: 0.86rem;
  font-weight: 600;
  touch-action: manipulation;
  -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
  transition: transform 0.2s ease, background 0.2s ease, border-color 0.2s ease;
}

.cta-short {
  display: none;
}

.cta:hover {
  transform: translateY(-2px);
}

.cta.primary {
  background: var(--ink);
  color: #f7faf8;
}

.cta.primary:hover {
  background: var(--teal);
}

.cta.ghost {
  border: 1px solid var(--line);
  background: rgba(255, 255, 255, 0.5);
  color: var(--ink-soft);
}

.cta.ghost:hover {
  border-color: rgba(47, 107, 92, 0.35);
  color: var(--teal);
}

.cta.tuner {
  border: 1px solid rgba(184, 134, 11, 0.45);
  background: linear-gradient(135deg, rgba(240, 193, 74, 0.22), rgba(232, 93, 59, 0.1));
  color: var(--accent-deep);
}

.cta.tuner:hover {
  background: linear-gradient(135deg, rgba(240, 193, 74, 0.34), rgba(232, 93, 59, 0.16));
}

.hero-visual {
  position: relative;
  min-height: 300px;
  animation: rise 0.85s ease 0.1s both;
}

.orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(10px);
  opacity: 0.9;
}

.orb-a {
  width: 180px;
  height: 180px;
  top: 6%;
  right: 6%;
  background: rgba(232, 93, 59, 0.22);
  animation: floaty 6s ease-in-out infinite;
}

.orb-b {
  width: 140px;
  height: 140px;
  bottom: 10%;
  left: 4%;
  background: rgba(47, 107, 92, 0.22);
  animation: floaty 7s ease-in-out 0.6s infinite;
}

.stage-art {
  position: absolute;
  inset: 8% 6%;
  border-radius: 22px;
  background:
    linear-gradient(145deg, rgba(255, 255, 255, 0.5), rgba(255, 255, 255, 0.12)),
    linear-gradient(160deg, #24362e, #121a16);
  border: 1px solid rgba(255, 255, 255, 0.28);
  box-shadow: var(--shadow);
  overflow: hidden;
}

.keys-strip {
  display: flex;
  gap: 3px;
  padding: 1.15rem 1rem 0;
  height: 40%;
}

.keys-strip span {
  flex: 1;
  border-radius: 0 0 5px 5px;
  background: linear-gradient(180deg, #f8fafb, #dfe6ea);
}

.keys-strip span.black {
  flex: 0.55;
  height: 58%;
  background: linear-gradient(180deg, #2b3631, #121916);
}

.drum-ring {
  position: absolute;
  width: 112px;
  height: 112px;
  right: 11%;
  bottom: 14%;
  border-radius: 50%;
  border: 9px solid rgba(196, 161, 74, 0.72);
  box-shadow: inset 0 0 0 14px rgba(20, 32, 24, 0.42);
}

.string-glow {
  position: absolute;
  left: 10%;
  right: 42%;
  bottom: 20%;
  height: 2px;
  background: linear-gradient(90deg, transparent, rgba(255, 230, 200, 0.9), transparent);
  box-shadow: 0 16px 0 rgba(255, 230, 200, 0.4), 0 32px 0 rgba(255, 230, 200, 0.22);
}

/* ——— Sections ——— */
.section {
  padding-block: 0.25rem 2rem;
}

.section-head {
  max-width: 34rem;
  margin-bottom: 0.8rem;
}

.section-head::before {
  content: '';
  display: block;
  width: 2rem;
  height: 2px;
  margin-bottom: 0.55rem;
  border-radius: 2px;
  background: linear-gradient(90deg, var(--teal), rgba(47, 107, 92, 0.15));
}

.section-head h2 {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(1.28rem, 2.6vw, 1.75rem);
  letter-spacing: 0.02em;
  font-weight: 600;
}

.section-head p {
  margin: 0.3rem 0 0;
  color: var(--muted);
  font-size: 0.88rem;
  line-height: 1.5;
}

/* ——— Tuner ——— */
.tuner-promo {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.55rem 1rem;
  margin-bottom: 0.75rem;
  padding: 0.85rem 1rem;
  border-radius: var(--radius);
  background:
    linear-gradient(125deg, rgba(240, 193, 74, 0.16), rgba(232, 93, 59, 0.07) 55%, rgba(255, 255, 255, 0.52)),
    var(--panel);
  border: 1px solid rgba(184, 134, 11, 0.32);
  box-shadow: 0 8px 24px rgba(20, 32, 24, 0.04);
  animation: rise 0.55s ease both;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.tuner-promo:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow);
}

.tuner-promo-copy {
  display: grid;
  gap: 0.18rem;
  min-width: 0;
  flex: 1 1 14rem;
}

.tuner-badge {
  width: fit-content;
  padding: 0.1rem 0.4rem;
  border-radius: 999px;
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  background: rgba(240, 193, 74, 0.35);
  color: #6b4e08;
}

.tuner-promo strong {
  font-family: var(--font-display);
  font-size: 1.12rem;
  font-weight: 600;
}

.tuner-promo .blurb {
  color: var(--muted);
  font-size: 0.84rem;
  line-height: 1.45;
}

.tuner-promo .go {
  flex-shrink: 0;
  margin-top: 0;
  font-size: 0.84rem;
  font-weight: 700;
  color: var(--accent-deep);
}

/* ——— Instrument grid ——— */
.grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 0.7rem;
}

.card {
  /* 六件：两行三列；勿再对第 4/5 张 span 3 */
  grid-column: span 2;
  display: grid;
  gap: 0.28rem;
  padding: 0.95rem 0.95rem 0.85rem;
  border-radius: var(--radius);
  background:
    linear-gradient(165deg, rgba(255, 255, 255, 0.78), rgba(255, 255, 255, 0.42));
  border: 1px solid var(--line);
  border-top: 3px solid var(--accent);
  box-shadow: 0 8px 22px rgba(20, 32, 24, 0.04);
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
  animation: rise 0.55s ease both;
  min-height: 100%;
  touch-action: manipulation;
  -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
}

.card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow);
}

.tag {
  font-size: 0.64rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--muted);
}

.card strong {
  font-family: var(--font-display);
  font-size: 1.12rem;
  font-weight: 600;
  line-height: 1.25;
}

.blurb {
  color: var(--muted);
  font-size: 0.84rem;
  line-height: 1.45;
}

.go {
  margin-top: 0.2rem;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--teal);
}

.more-note {
  margin: 0.75rem 0 0;
  max-width: 34rem;
  color: var(--muted);
  font-size: 0.78rem;
  line-height: 1.5;
}

/* ——— Steps ——— */
.step-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.7rem;
  counter-reset: step;
}

.step-list li {
  counter-increment: step;
  position: relative;
  padding: 0.9rem 0.9rem 0.85rem;
  border-radius: var(--radius);
  background:
    linear-gradient(165deg, rgba(255, 255, 255, 0.72), rgba(255, 255, 255, 0.38));
  border: 1px solid var(--line);
  box-shadow: 0 8px 22px rgba(20, 32, 24, 0.04);
  display: grid;
  gap: 0.25rem;
  grid-template-columns: auto 1fr;
  grid-template-rows: auto auto;
  column-gap: 0.65rem;
  align-content: start;
}

.step-list li::before {
  content: counter(step);
  grid-row: 1 / span 2;
  align-self: start;
  width: 1.55rem;
  height: 1.55rem;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-family: var(--font-body);
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0;
  background: var(--teal);
  color: #f4faf7;
  box-shadow: 0 0 0 3px rgba(47, 107, 92, 0.12);
}

.step-list strong {
  font-family: var(--font-display);
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.3;
  align-self: end;
}

.step-list span {
  grid-column: 2;
  color: var(--muted);
  font-size: 0.82rem;
  line-height: 1.45;
}

/* ——— Why ——— */
.points {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.7rem;
}

.points li {
  position: relative;
  padding: 0.85rem 0.9rem 0.8rem 0.95rem;
  border-radius: var(--radius);
  background:
    linear-gradient(165deg, rgba(255, 255, 255, 0.7), rgba(255, 255, 255, 0.36));
  border: 1px solid var(--line);
  border-left: 3px solid var(--teal-soft);
  box-shadow: 0 8px 22px rgba(20, 32, 24, 0.04);
  display: grid;
  gap: 0.22rem;
}

.points strong {
  font-family: var(--font-display);
  font-size: 0.98rem;
  font-weight: 600;
  line-height: 1.3;
  color: var(--ink);
}

.points span {
  color: var(--muted);
  line-height: 1.45;
  font-size: 0.82rem;
}

/* ——— Tablet ——— */
@media (max-width: 900px) {
  .hero {
    grid-template-columns: 1fr;
    min-height: auto;
    gap: 0.85rem;
    padding-block: 0.85rem 1rem;
  }

  .hero-visual {
    min-height: 168px;
    order: 0;
  }

  .stage-art {
    inset: 4% 0;
    border-radius: 16px;
  }

  .orb-a,
  .orb-b {
    width: 100px;
    height: 100px;
  }

  .section {
    padding-block: 0.15rem 1.45rem;
  }

  .section-head {
    margin-bottom: 0.55rem;
  }

  .section-head::before {
    width: 1.5rem;
    margin-bottom: 0.4rem;
  }

  .section-head h2 {
    font-size: 1.2rem;
  }

  .section-head p {
    margin-top: 0.22rem;
    font-size: 0.8rem;
  }

  /* 窄屏两列乐器，勿六张通栏叠高 */
  .grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.55rem;
  }

  .card {
    grid-column: auto;
    padding: 0.75rem 0.7rem 0.65rem;
    gap: 0.18rem;
  }

  .card strong {
    font-size: 1rem;
  }

  .card .blurb {
    font-size: 0.75rem;
    line-height: 1.4;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .card .go {
    font-size: 0.72rem;
    margin-top: 0.1rem;
  }

  .tag {
    font-size: 0.58rem;
  }

  .tuner-promo {
    padding: 0.7rem 0.8rem;
    margin-bottom: 0.6rem;
    gap: 0.4rem;
  }

  .tuner-promo strong {
    font-size: 1rem;
  }

  .tuner-promo .blurb {
    font-size: 0.76rem;
  }

  .tuner-promo .go {
    font-size: 0.76rem;
  }

  .more-note {
    margin-top: 0.55rem;
    font-size: 0.72rem;
  }

  .step-list,
  .points {
    grid-template-columns: 1fr;
    gap: 0;
    border-radius: var(--radius);
    border: 1px solid var(--line);
    background:
      linear-gradient(165deg, rgba(255, 255, 255, 0.72), rgba(255, 255, 255, 0.4));
    box-shadow: 0 8px 22px rgba(20, 32, 24, 0.04);
    overflow: hidden;
  }

  .step-list li,
  .points li {
    margin: 0;
    padding: 0.7rem 0.8rem;
    border: none;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
    border-bottom: 1px solid var(--line);
  }

  .points li {
    border-left: 3px solid var(--teal-soft);
    padding-left: 0.85rem;
  }

  .step-list li:last-child,
  .points li:last-child {
    border-bottom: none;
  }

  .step-list li::before {
    width: 1.35rem;
    height: 1.35rem;
    font-size: 0.68rem;
    box-shadow: 0 0 0 2px rgba(47, 107, 92, 0.12);
  }

  .step-list strong,
  .points strong {
    font-size: 0.9rem;
  }

  .step-list span,
  .points span {
    font-size: 0.76rem;
  }
}

/* H5 落地胶囊：收矮收字，须放样式表末尾 */
@media (max-width: 720px) {
  .hero {
    padding-block: 0.65rem 0.75rem;
    gap: 0.65rem;
  }

  .brand-hero .cn {
    font-size: 2.55rem;
  }

  .brand-hero .en {
    font-size: 0.72rem;
    letter-spacing: 0.26em;
  }

  .lead {
    margin-top: 0.55rem;
    font-size: 0.98rem;
  }

  .sub {
    margin-top: 0.28rem;
    font-size: 0.8rem;
    line-height: 1.45;
  }

  .cta-row {
    gap: 0.35rem;
    margin-top: 0.75rem;
  }

  .cta {
    min-height: 2.05rem;
    padding: 0.38rem 0.72rem;
    font-size: 0.75rem;
  }

  .cta-full {
    display: none;
  }

  .cta-short {
    display: inline;
  }

  /* 舞台再收矮，乐器区尽快进首屏 */
  .hero-visual {
    min-height: 118px;
  }

  .keys-strip {
    padding: 0.7rem 0.7rem 0;
    height: 46%;
  }

  .drum-ring {
    width: 72px;
    height: 72px;
    border-width: 6px;
    box-shadow: inset 0 0 0 9px rgba(20, 32, 24, 0.42);
  }

  .string-glow {
    box-shadow: 0 10px 0 rgba(255, 230, 200, 0.35), 0 20px 0 rgba(255, 230, 200, 0.18);
  }

  .section {
    padding-block: 0.1rem 1.2rem;
  }

  .tuner-promo-copy {
    flex: 1 1 auto;
  }

  .tuner-promo .blurb {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
}
</style>

<style>
/* 非 scoped：html.is-h5 兜底 */
html.is-h5 .home .cta-row {
  gap: 0.35rem;
  margin-top: 0.75rem;
}

html.is-h5 .home .cta {
  min-height: 2.05rem;
  padding: 0.38rem 0.72rem;
  font-size: 0.75rem;
}

html.is-h5 .home .cta-full {
  display: none;
}

html.is-h5 .home .cta-short {
  display: inline;
}

html.is-h5 .home .hero {
  padding-block: 0.65rem 0.75rem;
  gap: 0.65rem;
  min-height: auto;
}

html.is-h5 .home .brand-hero .cn {
  font-size: 2.55rem;
}

html.is-h5 .home .lead {
  margin-top: 0.55rem;
  font-size: 0.98rem;
}

html.is-h5 .home .sub {
  margin-top: 0.28rem;
  font-size: 0.8rem;
}

html.is-h5 .home .hero-visual {
  min-height: 118px;
}

html.is-h5 .home .section {
  padding-block: 0.1rem 1.2rem;
}

html.is-h5 .home .section-head {
  margin-bottom: 0.55rem;
}

html.is-h5 .home .section-head h2 {
  font-size: 1.2rem;
}

html.is-h5 .home .section-head p {
  font-size: 0.8rem;
}

html.is-h5 .home .grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.55rem;
}

html.is-h5 .home .card {
  grid-column: auto;
  padding: 0.75rem 0.7rem 0.65rem;
}

html.is-h5 .home .card strong {
  font-size: 1rem;
}

html.is-h5 .home .card .blurb {
  font-size: 0.75rem;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

html.is-h5 .home .card .go {
  font-size: 0.72rem;
}

html.is-h5 .home .tuner-promo {
  padding: 0.7rem 0.8rem;
  margin-bottom: 0.6rem;
}

html.is-h5 .home .tuner-promo strong {
  font-size: 1rem;
}

html.is-h5 .home .tuner-promo .blurb {
  font-size: 0.76rem;
}

html.is-h5 .home .step-list,
html.is-h5 .home .points {
  grid-template-columns: 1fr;
  gap: 0;
  border-radius: var(--radius);
  border: 1px solid var(--line);
  background:
    linear-gradient(165deg, rgba(255, 255, 255, 0.72), rgba(255, 255, 255, 0.4));
  box-shadow: 0 8px 22px rgba(20, 32, 24, 0.04);
  overflow: hidden;
}

html.is-h5 .home .step-list li,
html.is-h5 .home .points li {
  margin: 0;
  padding: 0.7rem 0.8rem;
  border: none;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
  border-bottom: 1px solid var(--line);
}

html.is-h5 .home .points li {
  border-left: 3px solid var(--teal-soft);
}

html.is-h5 .home .step-list li:last-child,
html.is-h5 .home .points li:last-child {
  border-bottom: none;
}

html.is-h5 .home .step-list li::before {
  width: 1.35rem;
  height: 1.35rem;
  font-size: 0.68rem;
  background: var(--teal);
}

html.is-h5 .home .step-list strong,
html.is-h5 .home .points strong {
  font-size: 0.9rem;
}

html.is-h5 .home .step-list span,
html.is-h5 .home .points span {
  font-size: 0.76rem;
  color: var(--muted);
}
</style>
