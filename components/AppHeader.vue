<script setup lang="ts">
import { INSTRUMENTS } from '~/utils/samples'

const route = useRoute()

/** H5：与标题同行，固定几个 +「更多」；桌面展全。 */
const H5_VISIBLE = 3
const MQ = '(max-width: 720px)'

/**
 * 默认按 H5 紧凑渲染，避免刷新首屏把 6 个芯片塞进一行被裁成黑块。
 * 客户端 setup 里立刻按真实宽度纠正（桌面会展开）。
 */
const isH5 = ref(true)
if (import.meta.client) {
  isH5.value = window.matchMedia(MQ).matches
}

const moreOpen = ref(false)
const moreBtnRef = ref<HTMLButtonElement | null>(null)
const moreMenuRef = ref<HTMLElement | null>(null)
const moreStyle = ref<Record<string, string>>({})
let mql: MediaQueryList | null = null

const all = INSTRUMENTS

const primary = computed(() => {
  if (!isH5.value) return [...all]
  const list = all.map((i) => i)
  const activeIdx = list.findIndex((i) => i.path === route.path)
  // 当前乐器若不在前 N，换入末位，保证选中态始终可见
  if (activeIdx >= H5_VISIBLE) {
    const [active] = list.splice(activeIdx, 1)
    list.splice(H5_VISIBLE - 1, 0, active)
  }
  return list.slice(0, H5_VISIBLE)
})

const overflow = computed(() => {
  if (!isH5.value) return []
  const shown = new Set(primary.value.map((i) => i.id))
  return all.filter((i) => !shown.has(i.id))
})

const moreHasActive = computed(() => overflow.value.some((i) => i.path === route.path))

function placeMoreMenu() {
  const el = moreBtnRef.value
  if (!el) return
  const r = el.getBoundingClientRect()
  const width = Math.min(168, window.innerWidth - 24)
  const left = Math.min(Math.max(12, r.right - width), window.innerWidth - width - 12)
  moreStyle.value = {
    left: `${left}px`,
    top: `${r.bottom + 6}px`,
    width: `${width}px`,
  }
}

function toggleMore() {
  if (moreOpen.value) {
    moreOpen.value = false
    return
  }
  placeMoreMenu()
  moreOpen.value = true
}

function closeMore() {
  moreOpen.value = false
}

function onDocPointer(e: PointerEvent) {
  if (!moreOpen.value) return
  const t = e.target
  if (!(t instanceof Node)) return
  if (moreBtnRef.value?.contains(t) || moreMenuRef.value?.contains(t)) return
  moreOpen.value = false
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') moreOpen.value = false
}

function syncH5() {
  isH5.value = !!mql?.matches
  if (!isH5.value) moreOpen.value = false
}

onMounted(() => {
  mql = window.matchMedia(MQ)
  syncH5()
  mql.addEventListener('change', syncH5)
  window.addEventListener('pointerdown', onDocPointer, true)
  window.addEventListener('keydown', onKey)
  window.addEventListener('resize', closeMore)
  window.addEventListener('scroll', closeMore, true)
})

onBeforeUnmount(() => {
  mql?.removeEventListener('change', syncH5)
  window.removeEventListener('pointerdown', onDocPointer, true)
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('resize', closeMore)
  window.removeEventListener('scroll', closeMore, true)
})

watch(
  () => route.path,
  () => {
    moreOpen.value = false
  },
)
</script>

<template>
  <header class="header" :class="{ 'is-h5': isH5 }">
    <div class="page bar">
      <NuxtLink to="/" class="brand" aria-label="Yinyue 首页">
        <span class="mark" aria-hidden="true" />
        <span class="word">
          <span class="cn">音域</span>
          <span class="en">Yinyue</span>
        </span>
      </NuxtLink>

      <nav class="nav" aria-label="乐器导航">
        <NuxtLink
          v-for="item in primary"
          :key="item.id"
          :to="item.path"
          class="nav-link"
          :class="{ on: route.path === item.path }"
        >
          {{ item.short }}
        </NuxtLink>

        <button
          v-if="overflow.length"
          ref="moreBtnRef"
          type="button"
          class="more-btn"
          :class="{ on: moreOpen || moreHasActive }"
          :aria-expanded="moreOpen"
          aria-haspopup="menu"
          aria-label="更多乐器"
          @click="toggleMore"
        >
          更多
          <span class="chev" aria-hidden="true" />
        </button>
      </nav>
    </div>

    <Teleport to="body">
      <div
        v-if="moreOpen"
        ref="moreMenuRef"
        class="more-menu"
        role="menu"
        aria-label="更多乐器"
        :style="moreStyle"
      >
        <NuxtLink
          v-for="item in overflow"
          :key="item.id"
          role="menuitem"
          :to="item.path"
          class="more-opt"
          :class="{ on: route.path === item.path }"
          @click="closeMore"
        >
          {{ item.short }}
        </NuxtLink>
      </div>
    </Teleport>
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
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem;
  min-height: 2.85rem;
  padding-top: 0.4rem;
  padding-bottom: 0.4rem;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  flex: 0 0 auto;
}

.mark {
  width: 1.25rem;
  height: 1.25rem;
  border-radius: 0.38rem;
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
  font-size: 0.92rem;
  letter-spacing: 0.04em;
}

.en {
  display: none;
  font-size: 0.58rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--muted);
}

.nav {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.15rem;
  flex: 1 1 auto;
  min-width: 0;
  /* 勿 hidden：刷新误渲染多芯片时会把选中黑胶囊裁成怪块 */
  overflow: visible;
}

.nav-link {
  flex: 0 0 auto;
  padding: 0.28rem 0.48rem;
  border-radius: 999px;
  font-size: 0.74rem;
  color: var(--ink-soft);
  transition: background 0.2s ease, color 0.2s ease;
  min-height: 1.85rem;
  display: inline-flex;
  align-items: center;
  white-space: nowrap;
  touch-action: manipulation;
  -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
}

.nav-link:hover {
  background: rgba(20, 32, 24, 0.08);
  color: var(--ink);
}

.nav-link.on {
  background: var(--ink);
  color: #f4f7f9;
}

/* 「更多」：展示体 + 轻描边，与乐器胶囊区分开 */
.more-btn {
  flex: 0 0 auto;
  gap: 0.32rem;
  padding: 0.22rem 0.55rem 0.22rem 0.62rem;
  min-height: 1.85rem;
  display: inline-flex;
  align-items: center;
  white-space: nowrap;
  border-radius: 999px;
  border: 1px dashed color-mix(in srgb, var(--teal) 42%, transparent);
  background: color-mix(in srgb, var(--teal) 7%, transparent);
  color: var(--teal);
  font-family: var(--font-display);
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
  transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
}

.more-btn:hover {
  background: color-mix(in srgb, var(--teal) 14%, transparent);
  border-color: color-mix(in srgb, var(--teal) 58%, transparent);
  color: var(--teal);
}

.more-btn.on {
  background: var(--teal);
  border-style: solid;
  border-color: var(--teal);
  color: #f4f7f9;
  letter-spacing: 0.12em;
}

.more-btn .chev {
  width: 0.32rem;
  height: 0.32rem;
  margin-left: -0.06rem;
  border-right: 1.5px solid currentColor;
  border-bottom: 1.5px solid currentColor;
  transform: rotate(45deg) translateY(-1px);
  opacity: 0.85;
  transition: transform 0.18s ease;
}

.more-btn[aria-expanded='true'] .chev {
  transform: rotate(225deg) translateY(-1px);
}

@media (min-width: 721px) {
  .bar {
    gap: 0.85rem;
    min-height: 3.75rem;
    padding-top: 0;
    padding-bottom: 0;
  }

  .brand {
    gap: 0.55rem;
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
    display: block;
    font-size: 0.62rem;
  }

  .nav {
    gap: 0.28rem;
  }

  .nav-link {
    padding: 0.42rem 0.72rem;
    font-size: 0.84rem;
    min-height: 2.2rem;
  }

  .more-btn {
    padding: 0.36rem 0.72rem 0.36rem 0.78rem;
    font-size: 0.88rem;
    min-height: 2.2rem;
    letter-spacing: 0.16em;
  }
}
</style>

<style>
/* Teleported more menu */
.more-menu {
  position: fixed;
  z-index: 90;
  display: grid;
  gap: 0.2rem;
  padding: 0.4rem;
  border-radius: 14px;
  background: var(--panel-solid);
  border: 1px solid var(--line);
  box-shadow: var(--shadow);
  color: var(--ink);
  animation: instr-more-in 0.14s ease both;
}

.more-menu .more-opt {
  display: flex;
  align-items: center;
  min-height: 2.2rem;
  padding: 0.45rem 0.75rem;
  border-radius: 10px;
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--ink);
  text-decoration: none;
  -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
}

.more-menu .more-opt:hover,
.more-menu .more-opt:active {
  background: color-mix(in srgb, var(--teal) 12%, transparent);
}

.more-menu .more-opt.on {
  background: color-mix(in srgb, var(--teal) 18%, transparent);
  color: var(--teal);
}

@keyframes instr-more-in {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
</style>
