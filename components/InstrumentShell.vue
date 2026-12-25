<script setup lang="ts">
import type { InstrumentId } from '~/utils/samples'
import { hasTuner } from '~/utils/tunings'

const props = defineProps<{
  title: string
  english: string
  summary: string
  instrument: InstrumentId
}>()

const route = useRoute()
const router = useRouter()

const tipsOpen = ref(false)
const tunerOpen = ref(false)
const showTuner = computed(() => hasTuner(props.instrument))

function openTips() {
  tipsOpen.value = true
}

function openTuner() {
  tunerOpen.value = true
}

function closeTuner() {
  tunerOpen.value = false
  if (route.query.tuner != null) {
    const q = { ...route.query }
    delete q.tuner
    router.replace({ path: route.path, query: q })
  }
}

provide('openInstrumentTips', openTips)

watch(
  () => route.query.tuner,
  (v) => {
    if (!showTuner.value) return
    if (v === '1' || v === 'true' || v === '') openTuner()
  },
  { immediate: true },
)
</script>

<template>
  <section class="page instrument">
    <header class="intro">
      <p class="eyebrow">{{ english }}</p>
      <div class="title-row">
        <h1>{{ title }}</h1>
        <div class="title-actions">
          <button
            v-if="showTuner"
            type="button"
            class="tips-btn tuner-btn"
            @click="openTuner"
          >
            调音器
          </button>
          <button type="button" class="tips-btn" @click="tipsOpen = true">
            使用技巧
          </button>
        </div>
      </div>
      <p class="summary">{{ summary }}</p>
    </header>

    <ClientOnly>
      <AudioGate :instrument="instrument">
        <FirstPlayHint :instrument="instrument" />
        <StudioBar />
        <SongSelectBar :instrument="instrument" />
        <div class="stage">
          <slot />
        </div>
      </AudioGate>
      <template #fallback>
        <div class="fallback" role="status">
          <span class="fallback-spin" aria-hidden="true" />
          正在准备演奏台…
        </div>
      </template>
    </ClientOnly>

    <InstrumentTipsDialog
      :open="tipsOpen"
      :instrument="instrument"
      :title="title"
      @close="tipsOpen = false"
    />

    <ClientOnly>
      <InstrumentTuner
        v-if="showTuner"
        :open="tunerOpen"
        :instrument="instrument"
        :title="title"
        @close="closeTuner"
      />
    </ClientOnly>
  </section>
</template>

<style scoped>
.instrument {
  padding: 0.65rem 0 1.75rem;
  animation: rise 0.55s ease both;
}

.intro {
  max-width: 42rem;
  margin-bottom: 0.45rem;
}

.eyebrow {
  margin: 0 0 0.15rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  font-size: 0.66rem;
  color: var(--teal);
}

.title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem 0.65rem;
}

.title-actions {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem;
}

.tuner-btn {
  border-color: rgba(232, 93, 59, 0.28);
  background: rgba(232, 93, 59, 0.08);
  color: var(--accent-deep);
}

.tuner-btn:hover {
  background: rgba(232, 93, 59, 0.14);
}

h1 {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(1.2rem, 3.6vw, 2.45rem);
  letter-spacing: -0.02em;
}

.tips-btn {
  flex-shrink: 0;
  padding: 0.28rem 0.65rem;
  min-height: 1.85rem;
  border-radius: 999px;
  border: 1px solid rgba(47, 107, 92, 0.28);
  background: rgba(47, 107, 92, 0.08);
  color: var(--teal);
  font-size: 0.76rem;
  font-weight: 600;
}

.tips-btn:hover {
  background: rgba(47, 107, 92, 0.14);
}

.summary {
  margin: 0.45rem 0 0;
  color: var(--ink-soft);
  line-height: 1.55;
  font-size: 0.9rem;
}

@media (max-width: 720px) {
  .instrument {
    padding: 0.25rem 0 1rem;
  }

  .intro {
    margin-bottom: 0.2rem;
  }

  .eyebrow {
    font-size: 0.58rem;
    margin-bottom: 0.08rem;
  }

  h1 {
    font-size: 1.15rem;
  }

  .tips-btn {
    padding: 0.18rem 0.48rem;
    min-height: 1.55rem;
    font-size: 0.68rem;
  }

  .summary {
    display: none;
  }

  .stage {
    margin-top: 0.1rem;
  }

  .fallback {
    min-height: auto;
    padding: 0.85rem 0.75rem;
  }
}

.fallback {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  width: 100%;
  margin: 0.35rem 0 0.75rem;
  padding: 1rem 0.85rem;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: rgba(255, 255, 255, 0.48);
  color: var(--ink-soft);
  font-size: 0.86rem;
  font-weight: 600;
}

.fallback-spin {
  width: 0.85rem;
  height: 0.85rem;
  border-radius: 50%;
  border: 2px solid rgba(20, 32, 24, 0.15);
  border-top-color: var(--ink);
  animation: fallback-spin 0.7s linear infinite;
  flex-shrink: 0;
}

@keyframes fallback-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
