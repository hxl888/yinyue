<script setup lang="ts">
import { getInstrumentTips } from '~/utils/instrumentTips'
import type { InstrumentId } from '~/utils/samples'

const props = defineProps<{
  open: boolean
  instrument: InstrumentId
  title: string
}>()

const emit = defineEmits<{ close: [] }>()

const tips = computed(() => getInstrumentTips(props.instrument))
const { lockPage } = usePageScrollLock({ scrollableSelector: '.tips-body' })

watch(
  () => props.open,
  (v) => {
    lockPage(v)
    if (v) nextTick(() => (document.getElementById('tips-close') as HTMLButtonElement | null)?.focus())
  },
  { immediate: true },
)

function onKey(e: KeyboardEvent) {
  if (!props.open) return
  if (e.key === 'Escape') {
    e.preventDefault()
    emit('close')
  }
}

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  lockPage(false)
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="tips-root"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tips-title"
    >
      <button type="button" class="backdrop" aria-label="关闭" @click="emit('close')" />
      <div class="panel">
        <header class="head">
          <div>
            <p class="eyebrow">使用技巧</p>
            <h2 id="tips-title">{{ title }}</h2>
          </div>
          <button id="tips-close" type="button" class="close" aria-label="关闭" @click="emit('close')">
            ×
          </button>
        </header>

        <div class="tips-body">
          <p class="summary">{{ tips.summary }}</p>
          <section v-for="sec in tips.sections" :key="sec.title" class="sec">
            <h3>{{ sec.title }}</h3>
            <ul>
              <li v-for="(item, i) in sec.items" :key="i">{{ item }}</li>
            </ul>
          </section>
        </div>

        <footer class="foot">
          <button type="button" class="done" @click="emit('close')">知道了，开始弹</button>
        </footer>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.tips-root {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: grid;
  place-items: end center;
  padding: 0;
}

.backdrop {
  position: absolute;
  inset: 0;
  background: rgba(20, 32, 24, 0.42);
  backdrop-filter: blur(3px);
}

.panel {
  position: relative;
  z-index: 1;
  width: min(100%, 28rem);
  max-height: min(88vh, 640px);
  display: flex;
  flex-direction: column;
  background: var(--panel-solid);
  border-radius: 18px 18px 0 0;
  border: 1px solid var(--line);
  border-bottom: none;
  box-shadow: var(--shadow);
  animation: sheet-up 0.28s ease both;
  overscroll-behavior: contain;
}

.head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 1rem 1.1rem 0.65rem;
  border-bottom: 1px solid var(--line);
}

.eyebrow {
  margin: 0 0 0.15rem;
  font-size: 0.72rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--teal);
}

h2 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.35rem;
  letter-spacing: -0.02em;
}

.close {
  flex-shrink: 0;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 999px;
  background: var(--panel);
  border: 1px solid var(--line);
  font-size: 1.35rem;
  line-height: 1;
  color: var(--ink-soft);
}

.tips-body {
  flex: 1;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 0.85rem 1.1rem 0.5rem;
  -webkit-overflow-scrolling: touch;
}

.summary {
  margin: 0 0 0.85rem;
  color: var(--ink-soft);
  font-size: 0.9rem;
  line-height: 1.55;
}

.sec {
  margin-bottom: 0.95rem;
}

.sec h3 {
  margin: 0 0 0.35rem;
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--teal);
  letter-spacing: 0.04em;
}

.sec ul {
  margin: 0;
  padding-left: 1.1rem;
  color: var(--ink-soft);
  font-size: 0.88rem;
  line-height: 1.55;
}

.sec li + li {
  margin-top: 0.28rem;
}

.foot {
  padding: 0.75rem 1.1rem calc(0.85rem + env(safe-area-inset-bottom));
  border-top: 1px solid var(--line);
}

.done {
  width: 100%;
  min-height: var(--tap);
  border-radius: 999px;
  background: var(--ink);
  color: #f7faf8;
  font-weight: 600;
  font-size: 0.92rem;
}

@keyframes sheet-up {
  from {
    transform: translateY(12%);
    opacity: 0.6;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

@media (min-width: 720px) {
  .tips-root {
    place-items: center;
    padding: 1.5rem;
  }

  .panel {
    border-radius: 18px;
    border-bottom: 1px solid var(--line);
    max-height: min(80vh, 620px);
    animation: pop 0.22s ease both;
  }

  @keyframes pop {
    from {
      transform: translateY(8px) scale(0.98);
      opacity: 0;
    }
    to {
      transform: none;
      opacity: 1;
    }
  }
}
</style>
