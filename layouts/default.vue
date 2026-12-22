<template>
  <div class="shell">
    <AppHeader />
    <main>
      <slot />
    </main>
    <footer class="foot">
      <div class="page foot-inner">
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

.muted {
  color: var(--muted) !important;
  font-size: 0.8rem !important;
}
</style>
