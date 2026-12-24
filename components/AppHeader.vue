<script setup lang="ts">
import { INSTRUMENTS } from '~/utils/samples'

const route = useRoute()

function scrollActiveNav() {
  const el = document.querySelector('.nav a.on') as HTMLElement | null
  el?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' })
}

onMounted(() => nextTick(scrollActiveNav))
watch(() => route.path, () => nextTick(scrollActiveNav))
</script>

<template>
  <header class="header">
    <div class="page bar">
      <div class="top">
        <NuxtLink to="/" class="brand" aria-label="Yinyue 首页">
          <span class="mark" aria-hidden="true" />
          <span class="word">
            <span class="cn">音域</span>
            <span class="en">Yinyue</span>
          </span>
        </NuxtLink>
      </div>

      <nav class="nav" aria-label="乐器导航">
        <NuxtLink
          v-for="item in INSTRUMENTS"
          :key="item.id"
          :to="item.path"
          :class="{ on: route.path === item.path }"
        >
          {{ item.short }}
        </NuxtLink>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.header {
  position: sticky;
  top: 0;
  z-index: 40;
  backdrop-filter: blur(14px);
  background: var(--header-bg);
  border-bottom: 1px solid var(--line);
  padding-top: env(safe-area-inset-top);
}

.bar {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding-top: 0.55rem;
  padding-bottom: 0.55rem;
}

.top {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  min-width: 0;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  flex-shrink: 0;
  min-width: 0;
}

.mark {
  width: 1.45rem;
  height: 1.45rem;
  border-radius: 0.45rem;
  background: linear-gradient(135deg, var(--accent), #f0a070 55%, var(--teal));
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.35);
}

.word {
  display: flex;
  flex-direction: column;
  line-height: 1.05;
}

.cn {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 1rem;
  letter-spacing: 0.04em;
}

.en {
  font-size: 0.58rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--muted);
}

.nav {
  display: flex;
  gap: 0.28rem;
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  mask-image: linear-gradient(90deg, #000 0, #000 calc(100% - 18px), transparent);
  padding-bottom: 0.1rem;
}

.nav::-webkit-scrollbar {
  display: none;
}

.nav a {
  flex: 0 0 auto;
  padding: 0.38rem 0.7rem;
  border-radius: 999px;
  font-size: 0.82rem;
  color: var(--ink-soft);
  transition: background 0.2s ease, color 0.2s ease;
  min-height: 2.1rem;
  display: inline-flex;
  align-items: center;
}

.nav a:hover {
  background: rgba(20, 32, 24, 0.08);
  color: var(--ink);
}

.nav a.on {
  background: var(--ink);
  color: #f4f7f9;
}

@media (min-width: 720px) {
  .bar {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: 0.85rem;
    min-height: 3.75rem;
    padding-top: 0;
    padding-bottom: 0;
  }

  .top {
    flex-shrink: 0;
    gap: 0.85rem;
  }

  .mark {
    width: 1.65rem;
    height: 1.65rem;
    border-radius: 0.5rem;
  }

  .cn {
    font-size: 1.05rem;
  }

  .en {
    font-size: 0.62rem;
  }

  .nav {
    width: auto;
    flex: 1;
    min-width: 0;
    justify-content: flex-end;
    mask-image: linear-gradient(90deg, transparent, #000 8px, #000 calc(100% - 12px), transparent);
  }

  .nav a {
    padding: 0.42rem 0.72rem;
    font-size: 0.84rem;
    min-height: 2.2rem;
  }
}

@media (max-width: 419px) {
  .en {
    display: none;
  }
}
</style>
