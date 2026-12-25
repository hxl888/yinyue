<script setup lang="ts">
import { INSTRUMENTS, type InstrumentId } from '~/utils/samples'
import { TUNER_INSTRUMENT_IDS, hasTuner } from '~/utils/tunings'

const route = useRoute()
const router = useRouter()

const tunables = computed(() =>
  TUNER_INSTRUMENT_IDS.map((id) => INSTRUMENTS.find((i) => i.id === id)!).filter(Boolean),
)

function resolveInstrument(raw: unknown): InstrumentId {
  const id = typeof raw === 'string' ? raw : ''
  if (hasTuner(id as InstrumentId)) return id as InstrumentId
  return 'guitar'
}

const instrument = computed({
  get: () => resolveInstrument(route.query.i),
  set: (id: InstrumentId) => {
    router.replace({ path: '/tuner', query: { i: id } })
  },
})

const current = computed(
  () => tunables.value.find((t) => t.id === instrument.value) ?? tunables.value[0],
)

usePageSeo({
  title: '在线调音器 · Yinyue',
  description:
    '免费在线调音器：用手机或电脑麦克风给真吉他、贝斯、小提琴、钢琴等调弦。开麦听音准，也可听标准音对照，无需安装。',
  ogTitle: '在线调音器 · Yinyue',
  ogDescription: '真琴麦克风调音，打开网页就能用。',
  path: '/tuner',
  keywords:
    '在线调音器,吉他调音器,贝斯调音器,小提琴调音器,钢琴调音器,麦克风调音,网页调音器,Yinyue,音域',
  breadcrumbs: [
    { name: '首页', path: '/' },
    { name: '调音器', path: '/tuner' },
  ],
})

onMounted(() => {
  if (!route.query.i) {
    router.replace({ path: '/tuner', query: { i: 'guitar' } })
  }
})
</script>

<template>
  <section class="page tuner-page">
    <header class="intro">
      <p class="eyebrow">Tuner</p>
      <h1>真琴调音器</h1>
      <p class="summary">开麦听音准；也可点「听标准音」对照。鼓组无需调音。</p>
    </header>

    <div class="chips" role="tablist" aria-label="选择乐器">
      <button
        v-for="item in tunables"
        :key="item.id"
        type="button"
        role="tab"
        class="chip"
        :class="{ on: item.id === instrument }"
        :aria-selected="item.id === instrument"
        :style="{ '--accent': item.accent }"
        @click="instrument = item.id"
      >
        {{ item.short }}
      </button>
    </div>

    <ClientOnly>
      <InstrumentTuner
        :key="instrument"
        :open="true"
        variant="page"
        :instrument="instrument"
        :title="current?.name ?? '调音'"
      />
      <template #fallback>
        <div class="fallback" role="status">正在准备调音器…</div>
      </template>
    </ClientOnly>
  </section>
</template>

<style scoped>
.tuner-page {
  padding: 0.65rem 0 2rem;
  animation: rise 0.55s ease both;
  max-width: 32rem;
}

.intro {
  margin-bottom: 0.75rem;
}

.eyebrow {
  margin: 0 0 0.15rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  font-size: 0.66rem;
  color: #b8860b;
  font-weight: 700;
}

h1 {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(1.35rem, 4vw, 2.1rem);
  letter-spacing: -0.02em;
}

.summary {
  margin: 0.4rem 0 0;
  color: var(--ink-soft);
  line-height: 1.55;
  font-size: 0.9rem;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-bottom: 0.85rem;
}

.chip {
  padding: 0.35rem 0.75rem;
  min-height: 2rem;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: rgba(255, 255, 255, 0.5);
  color: var(--ink-soft);
  font-size: 0.82rem;
  font-weight: 600;
  touch-action: manipulation;
  -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

.chip:hover {
  border-color: color-mix(in srgb, var(--accent) 45%, var(--line));
  color: var(--ink);
}

.chip.on {
  background: var(--ink);
  border-color: var(--ink);
  color: #f7faf8;
}

.fallback {
  padding: 2rem 1rem;
  text-align: center;
  border-radius: 14px;
  border: 1px solid var(--line);
  background: rgba(255, 255, 255, 0.48);
  color: var(--ink-soft);
  font-size: 0.88rem;
  font-weight: 600;
}

@media (max-width: 720px) {
  .tuner-page {
    padding: 0.25rem 0 1.25rem;
  }

  h1 {
    font-size: 1.2rem;
  }

  .summary {
    font-size: 0.82rem;
  }

  .chip {
    padding: 0.28rem 0.6rem;
    min-height: 1.75rem;
    font-size: 0.74rem;
  }
}
</style>
