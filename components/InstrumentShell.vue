<script setup lang="ts">
import type { InstrumentId } from '~/utils/samples'

defineProps<{
  title: string
  english: string
  summary: string
  instrument: InstrumentId
}>()

const tipsOpen = ref(false)

function openTips() {
  tipsOpen.value = true
}

provide('openInstrumentTips', openTips)
</script>

<template>
  <section class="page instrument">
    <header class="intro">
      <p class="eyebrow">{{ english }}</p>
      <div class="title-row">
        <h1>{{ title }}</h1>
        <button type="button" class="tips-btn" @click="tipsOpen = true">
          使用技巧
        </button>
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
        <InstrumentSwitcher :current="instrument" />
      </AudioGate>
      <template #fallback>
        <div class="fallback">正在准备演奏台…</div>
      </template>
    </ClientOnly>

    <InstrumentTipsDialog
      :open="tipsOpen"
      :instrument="instrument"
      :title="title"
      @close="tipsOpen = false"
    />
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

h1 {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(1.45rem, 4vw, 2.45rem);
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

@media (max-width: 719px) {
  .summary {
    display: none;
  }
}

.stage {
  margin-top: 0.25rem;
}

.fallback {
  min-height: 40vh;
  display: grid;
  place-items: center;
  color: var(--muted);
}

@media (min-width: 720px) {
  .instrument {
    padding: 1.4rem 0 2.75rem;
  }

  .intro {
    margin-bottom: 0.7rem;
  }

  .eyebrow {
    font-size: 0.72rem;
  }

  .tips-btn {
    padding: 0.35rem 0.8rem;
    min-height: 2rem;
    font-size: 0.8rem;
  }
}
</style>
