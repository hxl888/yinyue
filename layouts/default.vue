<script setup lang="ts">
import { useVisitCount } from '~/composables/useVisitCount'

const { siteUv, sitePv, failed, enabled, format } = useVisitCount()
</script>

<template>
  <div class="shell">
    <AppHeader />
    <main>
      <slot />
    </main>
    <footer class="foot">
      <div class="page foot-inner">
        <!-- 桌面：多行 -->
        <p v-if="enabled && !failed" class="visit-stats desk-only" aria-label="访问统计">
          <span
            >本站访客 <span class="visit-num">{{ format(siteUv) }}</span></span
          >
          <span class="visit-sep" aria-hidden="true">·</span>
          <span
            >累计访问 <span class="visit-num">{{ format(sitePv) }}</span></span
          >
        </p>
        <p class="tagline desk-only">
          <strong>音域 Yinyue</strong>
          · 没有乐器，也能在浏览器里弹一曲。
        </p>
        <p class="muted desk-only">
          钢琴 · 架子鼓 · 吉他 · 贝斯 · 小提琴 · 唢呐 ·
          <NuxtLink to="/tuner" class="foot-tuner">调音器</NuxtLink>
          · 免费即用，无需安装
        </p>

        <!-- H5：尽量一行 -->
        <p class="foot-one h5-only">
          <strong>音域</strong>
          <span class="rest">
            <span class="sep">·</span>
            <span class="soft">六件乐器 · 免费即用</span>
            <template v-if="enabled && !failed">
              <span class="sep">·</span>
              <span class="soft"
                >访 <span class="visit-num">{{ format(siteUv) }}</span> / 访次
                <span class="visit-num">{{ format(sitePv) }}</span></span
              >
            </template>
          </span>
        </p>
      </div>
    </footer>
    <ClientOnly>
      <ToastHost />
    </ClientOnly>
  </div>
</template>

<style scoped>
.shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

main {
  flex: 1;
}

.foot {
  margin-top: 3rem;
  border-top: 1px solid var(--line);
  padding: 1.5rem 0 calc(1.75rem + env(safe-area-inset-bottom));
}

.foot-inner {
  display: grid;
  gap: 0.35rem;
}

.foot p {
  margin: 0;
  font-size: 0.88rem;
  line-height: 1.55;
  color: var(--ink-soft);
}

.visit-stats {
  font-size: 0.8rem;
  letter-spacing: 0.04em;
  color: var(--muted);
}

.visit-num {
  color: var(--teal);
  font-variant-numeric: tabular-nums;
  margin-left: 0.12em;
}

.visit-sep {
  margin: 0 0.45em;
  opacity: 0.55;
}

.muted {
  color: var(--muted) !important;
  font-size: 0.8rem !important;
}

.foot-tuner {
  color: var(--accent-deep);
  font-weight: 600;
  text-decoration: none;
}

.foot-tuner:hover {
  color: var(--accent);
}

.h5-only {
  display: none;
}

@media (max-width: 720px) {
  .foot {
    margin-top: 0.75rem;
    padding: 0.5rem 0 calc(0.65rem + env(safe-area-inset-bottom));
  }

  .foot-inner {
    gap: 0;
  }

  .desk-only {
    display: none !important;
  }

  .h5-only {
    display: block;
  }

  .foot-one {
    display: flex;
    align-items: baseline;
    gap: 0;
    font-size: 11px;
    line-height: 1.35;
    white-space: nowrap;
    overflow: hidden;
    color: var(--ink-soft);
    -webkit-text-size-adjust: 100%;
    text-size-adjust: 100%;
  }

  .foot-one strong {
    flex-shrink: 0;
    font-size: 11px;
    font-weight: 650;
    color: var(--ink);
  }

  .foot-one .rest {
    display: inline-block;
    transform: scale(0.94);
    transform-origin: left center;
    font-size: 11px;
    font-weight: 400;
    color: var(--muted);
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .foot-one .sep {
    margin: 0 0.22em;
    opacity: 0.45;
  }

  .foot-one .visit-num {
    margin-left: 0.04em;
    color: var(--teal);
  }
}
</style>
