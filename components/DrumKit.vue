<script setup lang="ts">
import { DRUM_KITS, type DrumKitId } from '~/utils/samples'
import { useAudio } from '~/composables/useAudio'

const { hitDrum, loadDrumKit, activeDrumKit, loading } = useAudio()

const pads = [
  { id: 'crash', label: '吊镲', class: 'cym crash', key: 'g', row: 'top' },
  { id: 'ride', label: '叮叮镲', class: 'cym ride', key: 'h', row: 'top' },
  { id: 'hatClosed', label: '闭踩镲', class: 'cym hat', key: 'f', row: 'top', sample: 'hihat' },
  { id: 'hatOpen', label: '开踩镲', class: 'cym open', key: 'v', row: 'top' },
  { id: 'tom1', label: '高通', class: 'tom high', key: 'r', row: 'mid' },
  { id: 'tom2', label: '中通', class: 'tom mid', key: 't', row: 'mid' },
  { id: 'snare', label: '军鼓', class: 'drum snare', key: 'd', row: 'mid' },
  { id: 'tom3', label: '低通', class: 'tom low', key: 'y', row: 'mid' },
  { id: 'kick', label: '底鼓', class: 'drum kick', key: ' ', row: 'bottom' },
] as const

const flashing = reactive(new Set<string>())
const isH5 = ref(false)
const MQ = '(max-width: 720px)'
let mql: MediaQueryList | null = null

function velocityFromEvent(e: PointerEvent) {
  if (e.pressure > 0 && e.pressure < 1) return 0.3 + e.pressure * 0.7
  const el = e.currentTarget as HTMLElement
  const rect = el.getBoundingClientRect()
  const dx = (e.clientX - rect.left) / rect.width - 0.5
  const dy = (e.clientY - rect.top) / rect.height - 0.5
  // 中心更响，边缘更轻
  const dist = Math.min(1, Math.hypot(dx, dy) * 1.6)
  return Math.min(1, Math.max(0.35, 1 - dist * 0.45))
}

function hit(id: string, velocity = 0.9) {
  const pad = pads.find((p) => p.id === id)
  const sample = pad && 'sample' in pad && pad.sample ? pad.sample : id
  hitDrum(sample, velocity)
  flashing.add(id)
  window.setTimeout(() => flashing.delete(id), 140)
}

function onPadPointer(id: string, e: PointerEvent) {
  hit(id, velocityFromEvent(e))
}

function onKey(e: KeyboardEvent) {
  if (e.repeat) return
  const pad = pads.find((p) => p.key === e.key.toLowerCase() || (p.key === ' ' && e.code === 'Space'))
  if (!pad) return
  e.preventDefault()
  hit(pad.id, e.shiftKey ? 1 : 0.85)
}

async function switchKit(id: DrumKitId) {
  if (id === activeDrumKit.value) return
  await loadDrumKit(id)
}

const top = computed(() => pads.filter((p) => p.row === 'top'))
const mid = computed(() => pads.filter((p) => p.row === 'mid'))
const bottom = computed(() => pads.filter((p) => p.row === 'bottom'))

function syncH5() {
  isH5.value = !!mql?.matches
}

onMounted(() => {
  mql = window.matchMedia(MQ)
  syncH5()
  mql.addEventListener('change', syncH5)
  window.addEventListener('keydown', onKey)
})

onBeforeUnmount(() => {
  mql?.removeEventListener('change', syncH5)
  window.removeEventListener('keydown', onKey)
})
</script>

<template>
  <div class="kit" :class="{ 'is-h5': isH5 }">
    <div class="kits" role="tablist" aria-label="鼓组选择">
      <button
        v-for="(kit, id) in DRUM_KITS"
        :key="id"
        type="button"
        role="tab"
        :aria-selected="activeDrumKit === id"
        :class="{ on: activeDrumKit === id }"
        :disabled="loading"
        @click="switchKit(id as DrumKitId)"
      >
        {{ kit.label }}
      </button>
    </div>

    <div class="stage" role="group" aria-label="架子鼓">
      <div class="row">
        <button
          v-for="pad in top"
          :key="pad.id"
          type="button"
          class="pad"
          :class="[pad.class, { flash: flashing.has(pad.id) }]"
          :aria-label="pad.label"
          @pointerdown.prevent="onPadPointer(pad.id, $event)"
        >
          <span class="name">{{ pad.label }}</span>
          <span v-if="!isH5" class="key">{{ pad.key.toUpperCase() }}</span>
          <span v-if="flashing.has(pad.id)" class="ring" aria-hidden="true" />
        </button>
      </div>
      <div class="row">
        <button
          v-for="pad in mid"
          :key="pad.id"
          type="button"
          class="pad"
          :class="[pad.class, { flash: flashing.has(pad.id) }]"
          :aria-label="pad.label"
          @pointerdown.prevent="onPadPointer(pad.id, $event)"
        >
          <span class="name">{{ pad.label }}</span>
          <span v-if="!isH5" class="key">{{ pad.key.toUpperCase() }}</span>
          <span v-if="flashing.has(pad.id)" class="ring" aria-hidden="true" />
        </button>
      </div>
      <div class="row bottom">
        <button
          v-for="pad in bottom"
          :key="pad.id"
          type="button"
          class="pad"
          :class="[pad.class, { flash: flashing.has(pad.id) }]"
          :aria-label="pad.label"
          @pointerdown.prevent="onPadPointer(pad.id, $event)"
        >
          <span class="name">{{ pad.label }}</span>
          <span v-if="!isH5" class="key">{{ pad.key === ' ' ? 'Space' : pad.key.toUpperCase() }}</span>
          <span v-if="flashing.has(pad.id)" class="ring" aria-hidden="true" />
        </button>
      </div>
    </div>

    <p v-if="!isH5" class="hint">
      中心敲更响，边缘更轻。闭踩镲 F · 开踩镲 V · 吊镲 G · 叮叮镲 H · Shift+键 加重。
      练节奏可开节拍器，或用下方鼓机编排循环。
    </p>

    <DrumSequencer />
  </div>
</template>

<style scoped>
.kit {
  display: grid;
  gap: 1rem;
}

.kits {
  display: flex;
  gap: 0.45rem;
  flex-wrap: wrap;
}

.kits button {
  padding: 0.5rem 0.95rem;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--panel-solid);
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--ink-soft);
  transition: background 0.12s ease, color 0.12s ease;
}

.kits button.on {
  background: var(--teal);
  border-color: transparent;
  color: #f4faf7;
}

.kits button:disabled {
  opacity: 0.55;
}

.stage {
  display: grid;
  gap: 0.7rem;
  padding: 1.15rem;
  border-radius: calc(var(--radius) + 4px);
  background:
    radial-gradient(ellipse 80% 50% at 50% 0%, rgba(255, 255, 255, 0.14), transparent 55%),
    radial-gradient(circle at 20% 80%, rgba(47, 107, 92, 0.18), transparent 40%),
    linear-gradient(165deg, #2a3a32 0%, #15201b 55%, #0e1612 100%);
  box-shadow: var(--shadow);
  border: 1px solid rgba(255, 255, 255, 0.06);
}

.row {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.65rem;
}

.row.bottom {
  grid-template-columns: 1fr;
  max-width: 260px;
  margin-inline: auto;
  width: 100%;
}

.pad {
  position: relative;
  display: grid;
  place-items: center;
  gap: 0.2rem;
  min-height: var(--drum-pad);
  border-radius: 999px;
  color: #f7faf8;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.22),
    inset 0 -8px 16px rgba(0, 0, 0, 0.22),
    0 6px 14px rgba(0, 0, 0, 0.28);
  transition: transform 0.1s ease, filter 0.1s ease, box-shadow 0.1s ease;
  touch-action: manipulation;
  -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
}

.pad .name {
  position: relative;
  z-index: 1;
  font-family: var(--font-display);
  font-size: 1.02rem;
  font-weight: 700;
  letter-spacing: 0.01em;
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.25);
}

.pad .key {
  position: relative;
  z-index: 1;
  font-size: 0.7rem;
  letter-spacing: 0.08em;
  opacity: 0.65;
}

.pad.flash {
  transform: scale(0.955);
  filter: brightness(1.18);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.35),
    0 0 0 2px rgba(255, 255, 255, 0.2),
    0 4px 12px rgba(0, 0, 0, 0.3);
}

.ring {
  position: absolute;
  inset: 14%;
  border: 2px solid rgba(255, 255, 255, 0.55);
  border-radius: inherit;
  animation: pulse-ring 0.4s ease-out forwards;
  pointer-events: none;
}

@keyframes pulse-ring {
  from {
    transform: scale(0.86);
    opacity: 0.9;
  }
  to {
    transform: scale(1.12);
    opacity: 0;
  }
}

.tom {
  background:
    radial-gradient(circle at 32% 28%, rgba(255, 230, 190, 0.55), transparent 42%),
    radial-gradient(circle at 50% 50%, #c8965e 0%, #8b5e3c 52%, #4a2c18 100%);
}

.cym {
  background:
    radial-gradient(circle at 38% 30%, rgba(255, 255, 230, 0.7), transparent 40%),
    radial-gradient(circle at 50% 50%, #f0e2a8 0%, #c4a14a 48%, #7a5e22 100%);
  color: #1c180c;
}

.cym .name {
  text-shadow: none;
}

.cym.open {
  background:
    radial-gradient(circle at 38% 30%, rgba(255, 255, 245, 0.75), transparent 42%),
    radial-gradient(circle at 50% 50%, #fff3c4 0%, #d2b056 48%, #8a6a20 100%);
}

.drum.snare {
  background:
    radial-gradient(circle at 36% 28%, rgba(255, 255, 255, 0.65), transparent 40%),
    radial-gradient(circle at 50% 50%, #eef2f4 0%, #aeb8be 48%, #5a686e 100%);
  color: #142018;
}

.drum.snare .name {
  text-shadow: none;
}

.drum.kick {
  min-height: var(--drum-kick);
  background:
    radial-gradient(circle at 36% 26%, rgba(255, 255, 255, 0.18), transparent 42%),
    radial-gradient(circle at 50% 55%, #5b6d66 0%, #24332c 48%, #0a100e 100%);
  border-width: 2px;
  border-color: rgba(255, 255, 255, 0.14);
}

.hint {
  margin: 0;
  color: var(--muted);
  font-size: 0.88rem;
  line-height: 1.55;
}

/* —— H5：鼓垫好点、键位隐藏、密度收紧 —— */
.kit.is-h5 {
  gap: 0.55rem;
}

.kit.is-h5 .kits {
  gap: 0.35rem;
}

.kit.is-h5 .kits button {
  padding: 0.32rem 0.72rem;
  min-height: 2rem;
  font-size: 0.78rem;
}

.kit.is-h5 .stage {
  gap: 0.4rem;
  padding: 0.55rem;
  border-radius: 14px;
}

.kit.is-h5 .row {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.4rem;
}

.kit.is-h5 .row.bottom {
  max-width: 9.5rem;
}

.kit.is-h5 .pad {
  gap: 0;
  border-radius: 18px;
}

.kit.is-h5 .pad .name {
  font-size: 0.82rem;
}

.kit.is-h5 .drum.kick {
  border-radius: 999px;
}

@media (max-width: 720px) {
  .kit {
    gap: 0.55rem;
  }

  .kits button {
    padding: 0.32rem 0.72rem;
    font-size: 0.78rem;
  }

  .stage {
    gap: 0.4rem;
    padding: 0.55rem;
    border-radius: 14px;
  }

  .row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.4rem;
  }

  .row.bottom {
    max-width: 9.5rem;
  }

  .pad {
    gap: 0;
    border-radius: 18px;
  }

  .pad .name {
    font-size: 0.82rem;
  }

  .pad .key {
    display: none;
  }

  .drum.kick {
    border-radius: 999px;
  }

  .hint {
    display: none;
  }
}
</style>
