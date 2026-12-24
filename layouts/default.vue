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
        <p v-if="enabled && !failed" class="visit-stats" aria-label="访问统计">
          <span
            >本站访客 <span class="visit-num">{{ format(siteUv) }}</span></span
          >
          <span class="visit-sep" aria-hidden="true">·</span>
          <span
            >累计访问 <span class="visit-num">{{ format(sitePv) }}</span></span
          >
        </p>
        <p>
          <strong>音域 Yinyue</strong>
          · 没有乐器，也能在浏览器里弹一曲。
        </p>
        <p class="muted">钢琴 · 架子鼓 · 吉他 · 贝斯 · 小提琴 · 免费即用，无需安装</p>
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
</style>
