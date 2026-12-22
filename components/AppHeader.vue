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
      <NuxtLink to="/" class="brand" aria-label="Yinyue 首页">
        <span class="mark" aria-hidden="true" />
        <span class="word">
          <span class="cn">音域</span>
          <span class="en">Yinyue</span>
        </span>
      </NuxtLink>

      <div class="tools">
        <ClientOnly>
          <SkinPicker />
        </ClientOnly>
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
  align-items: center;
  justify-content: space-between;
  gap: 0.85rem;
  min-height: 3.75rem;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
  flex-shrink: 0;
}

.mark {
  width: 1.65rem;
  height: 1.65rem;
  border-radius: 0.5rem;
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
  font-size: 1.05rem;
  letter-spacing: 0.04em;
}

.en {
  font-size: 0.62rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--muted);
}

.tools {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.45rem;
  min-width: 0;
  flex: 1;
}

.nav {
  display: flex;
  gap: 0.25rem;
  justify-content: flex-end;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  mask-image: linear-gradient(90deg, transparent, #000 8px, #000 calc(100% - 12px), transparent);
  min-width: 0;
}

.nav::-webkit-scrollbar {
  display: none;
}

.nav a {
  flex: 0 0 auto;
  padding: 0.42rem 0.72rem;
  border-radius: 999px;
  font-size: 0.84rem;
  color: var(--ink-soft);
  transition: background 0.2s ease, color 0.2s ease;
  min-height: 2.2rem;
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
</style>
