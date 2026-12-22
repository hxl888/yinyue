<script setup lang="ts">
import { INSTRUMENTS } from '~/utils/samples'

useSeoMeta({
  title: 'Yinyue · 在线乐器 — 没有乐器也能弹一首曲子',
  description:
    'Yinyue 提供逼真采样的在线钢琴、架子鼓、木吉他、电贝斯与小提琴。打开浏览器即可演奏，适合灵感速记与零基础体验。',
  ogTitle: 'Yinyue · 在线乐器',
  ogDescription: '没有乐器也能弹一首曲子。逼真采样，点开即弹。',
  twitterCard: 'summary_large_image',
})

useHead({
  script: [
    {
      type: 'application/ld+json',
      children: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'Yinyue',
        alternateName: '音域',
        applicationCategory: 'MultimediaApplication',
        operatingSystem: 'Any',
        description: '在线虚拟乐器：钢琴、架子鼓、吉他、贝斯、小提琴',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'CNY' },
      }),
    },
  ],
})
</script>

<template>
  <div>
    <section class="hero page">
      <div class="hero-copy">
        <h1 class="brand-hero">
          <span class="cn">音域</span>
          <span class="en">Yinyue</span>
        </h1>
        <p class="lead">没有乐器，也能弹一首曲子。</p>
        <p class="sub">真实采样的钢琴、架子鼓、吉他等，打开网页就能玩。</p>
        <div class="cta-row">
          <NuxtLink class="cta primary" to="/piano">开始弹钢琴</NuxtLink>
          <a class="cta ghost" href="#instruments">浏览全部乐器</a>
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

    <section id="instruments" class="page section">
      <header class="section-head">
        <h2>选一件乐器</h2>
        <p>从最想碰的那一件开始就好。</p>
      </header>

      <div class="grid">
        <NuxtLink
          v-for="(item, i) in INSTRUMENTS"
          :key="item.id"
          :to="item.path"
          class="card"
          :style="{ '--accent': item.accent, animationDelay: `${i * 60}ms` }"
        >
          <span class="tag">{{ item.en }}</span>
          <strong>{{ item.name }}</strong>
          <span class="blurb">{{ item.blurb }}</span>
          <span class="go">进入演奏 →</span>
        </NuxtLink>
      </div>
      <p class="more-note">
        目前这五件都有完整本地采样。尤克里里、长笛等会随采样补上；
        进入任一乐器可点「使用技巧」看上手与练习法。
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
          <span>节拍器、鼓机、Capo、延音踏板、力度，都是为练习准备的。</span>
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
.hero {
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  gap: 2rem;
  align-items: center;
  /* Leave room so「选一件乐器」能探进首屏，利于转化 */
  min-height: min(72vh, 620px);
  padding-block: 1.4rem 1.75rem;
}

.hero-copy {
  animation: rise 0.7s ease both;
}

.brand-hero {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.brand-hero .cn {
  font-family: var(--font-display);
  font-size: clamp(3.2rem, 8vw, 5.4rem);
  line-height: 0.95;
  letter-spacing: 0.08em;
}

.brand-hero .en {
  font-size: 0.9rem;
  letter-spacing: 0.32em;
  text-transform: uppercase;
  color: var(--muted);
}

.lead {
  margin: 1.1rem 0 0;
  font-size: clamp(1.15rem, 2.4vw, 1.45rem);
  font-weight: 600;
}

.sub {
  margin: 0.55rem 0 0;
  max-width: 30rem;
  color: var(--ink-soft);
  line-height: 1.65;
  font-size: 0.98rem;
}

.cta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
  margin-top: 1.4rem;
}

.cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: var(--tap);
  padding: 0.85rem 1.3rem;
  border-radius: 999px;
  font-weight: 600;
  transition: transform 0.2s ease, background 0.2s ease;
}

.cta:hover {
  transform: translateY(-2px);
}

.cta.primary {
  background: var(--ink);
  color: #f7faf8;
}

.cta.primary:hover {
  background: var(--accent-deep);
}

.cta.ghost {
  border: 1px solid var(--line);
  background: rgba(255, 255, 255, 0.45);
}

.hero-visual {
  position: relative;
  min-height: 340px;
  animation: rise 0.85s ease 0.1s both;
}

.orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(8px);
}

.orb-a {
  width: 200px;
  height: 200px;
  top: 8%;
  right: 8%;
  background: rgba(232, 93, 59, 0.26);
  animation: floaty 6s ease-in-out infinite;
}

.orb-b {
  width: 160px;
  height: 160px;
  bottom: 12%;
  left: 6%;
  background: rgba(47, 107, 92, 0.26);
  animation: floaty 7s ease-in-out 0.6s infinite;
}

.stage-art {
  position: absolute;
  inset: 10% 8%;
  border-radius: 28px;
  background:
    linear-gradient(145deg, rgba(255, 255, 255, 0.55), rgba(255, 255, 255, 0.18)),
    linear-gradient(160deg, #22322b, #142018);
  border: 1px solid rgba(255, 255, 255, 0.35);
  box-shadow: var(--shadow);
  overflow: hidden;
}

.keys-strip {
  display: flex;
  gap: 4px;
  padding: 1.4rem 1.2rem 0;
  height: 42%;
}

.keys-strip span {
  flex: 1;
  border-radius: 0 0 6px 6px;
  background: linear-gradient(180deg, #f8fafb, #dfe6ea);
}

.keys-strip span.black {
  flex: 0.55;
  height: 58%;
  background: linear-gradient(180deg, #2b3631, #121916);
}

.drum-ring {
  position: absolute;
  width: 130px;
  height: 130px;
  right: 12%;
  bottom: 16%;
  border-radius: 50%;
  border: 10px solid rgba(196, 161, 74, 0.75);
  box-shadow: inset 0 0 0 16px rgba(20, 32, 24, 0.45);
}

.string-glow {
  position: absolute;
  left: 10%;
  right: 40%;
  bottom: 22%;
  height: 2px;
  background: linear-gradient(90deg, transparent, rgba(255, 230, 200, 0.9), transparent);
  box-shadow: 0 18px 0 rgba(255, 230, 200, 0.45), 0 36px 0 rgba(255, 230, 200, 0.25);
}

.section {
  padding-block: 0.5rem 2.75rem;
}

.section-head {
  max-width: 34rem;
  margin-bottom: 1.2rem;
}

.section-head h2 {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(1.55rem, 3vw, 2.05rem);
}

.section-head p {
  margin: 0.45rem 0 0;
  color: var(--ink-soft);
  line-height: 1.6;
}

.step-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.8rem;
  counter-reset: step;
}

.step-list li {
  counter-increment: step;
  position: relative;
  padding: 1.15rem 1.1rem 1.1rem 1.15rem;
  border-radius: var(--radius);
  background: rgba(255, 255, 255, 0.48);
  border: 1px solid var(--line);
  display: grid;
  gap: 0.35rem;
}

.step-list li::before {
  content: counter(step);
  width: 1.55rem;
  height: 1.55rem;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 0.78rem;
  font-weight: 700;
  background: var(--ink);
  color: #f7faf8;
  margin-bottom: 0.15rem;
}

.step-list strong {
  font-family: var(--font-display);
  font-size: 1.15rem;
}

.step-list span {
  color: var(--ink-soft);
  font-size: 0.9rem;
  line-height: 1.5;
}

.grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 0.85rem;
}

.card {
  grid-column: span 2;
  display: grid;
  gap: 0.4rem;
  padding: 1.15rem 1.1rem 1.05rem;
  border-radius: var(--radius);
  background: var(--panel);
  border: 1px solid var(--line);
  border-top: 3px solid var(--accent);
  box-shadow: 0 10px 30px rgba(20, 32, 24, 0.05);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  animation: rise 0.55s ease both;
  min-height: 100%;
}

.card:nth-child(4),
.card:nth-child(5) {
  grid-column: span 3;
}

.card:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow);
}

.tag {
  font-size: 0.7rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--muted);
}

.card strong {
  font-family: var(--font-display);
  font-size: 1.28rem;
}

.blurb {
  color: var(--ink-soft);
  font-size: 0.9rem;
  line-height: 1.5;
}

.go {
  margin-top: 0.25rem;
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--teal);
}

.more-note {
  margin: 1rem 0 0;
  max-width: 36rem;
  color: var(--muted);
  font-size: 0.85rem;
  line-height: 1.55;
}

.points {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.85rem;
}

.points li {
  padding: 1.15rem;
  border-radius: var(--radius);
  background: rgba(255, 255, 255, 0.4);
  border: 1px solid var(--line);
  display: grid;
  gap: 0.35rem;
}

.points strong {
  font-family: var(--font-display);
  font-size: 1.12rem;
}

.points span {
  color: var(--ink-soft);
  line-height: 1.55;
  font-size: 0.9rem;
}

@media (max-width: 900px) {
  .hero {
    grid-template-columns: 1fr;
    min-height: auto;
    gap: 1.25rem;
  }

  .hero-visual {
    min-height: 220px;
    /* Keep brand copy first — designer brand-first rule */
    order: 0;
  }

  .step-list,
  .grid,
  .points {
    grid-template-columns: 1fr;
  }

  .card,
  .card:nth-child(4),
  .card:nth-child(5) {
    grid-column: auto;
  }
}
</style>
