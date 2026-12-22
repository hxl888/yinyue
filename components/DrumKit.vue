<script setup lang="ts">
import { DRUM_KITS, type DrumKitId } from '~/utils/samples'

const { hitDrum, loadDrumKit, activeDrumKit, loading } = useAudio()

const pads = [
  { id: 'crash', label: '吊镲', class: 'cym crash', key: 'g', row: 'top' },
  { id: 'tom1', label: '高通', class: 'tom high', key: 'r', row: 'top' },
  { id: 'tom2', label: '中通', class: 'tom mid', key: 't', row: 'top' },
  { id: 'ride', label: '叮叮镲', class: 'cym ride', key: 'h', row: 'top' },
  { id: 'hatClosed', label: '闭踩镲', class: 'cym hat', key: 'f', row: 'mid', sample: 'hihat' },
  { id: 'snare', label: '军鼓', class: 'drum snare', key: 'd', row: 'mid' },
  { id: 'tom3', label: '低通', class: 'tom low', key: 'y', row: 'mid' },
  { id: 'hatOpen', label: '开踩镲', class: 'cym open', key: 'v', row: 'mid' },
  { id: 'kick', label: '底鼓', class: 'drum kick', key: ' ', row: 'bottom' },
] as const

const flashing = reactive(new Set<string>())

function velocityFromEvent(e: PointerEvent) {
  if (e.pressure > 0 && e.pressure < 1) return 0.3 + e.pressure * 0.7
  const el = e.currentTarget as HTMLElement
  const rect = el.getBoundingClientRect()
  const dx = (e.clientX - rect.left) / rect.width - 0.5
  const dy = (e.clientY - rect.top) / rect.height - 0.5
  // Center hits a bit louder; edge hits softer — more like a drum head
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

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="kit">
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
          <span class="key">{{ pad.key.toUpperCase() }}</span>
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
          <span class="key">{{ pad.key.toUpperCase() }}</span>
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
          <span class="key">{{ pad.key === ' ' ? 'Space' : pad.key.toUpperCase() }}</span>
          <span v-if="flashing.has(pad.id)" class="ring" aria-hidden="true" />
        </button>
      </div>
    </div>

    <p class="hint">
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
  gap: 0.5rem;
  flex-wrap: wrap;
}

.kits button {
  padding: 0.55rem 1rem;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--panel);
  font-size: 0.88rem;
}

.kits button.on {
  background: var(--teal);
  border-color: transparent;
  color: #f4faf7;
}

.stage {
  display: grid;
  gap: 0.75rem;
  padding: 1.2rem;
  border-radius: calc(var(--radius) + 4px);
  background:
    radial-gradient(circle at 50% 20%, rgba(255, 255, 255, 0.28), transparent 45%),
    linear-gradient(160deg, #24332c, #15201b 70%);
  box-shadow: var(--shadow);
}

.row {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.7rem;
}

.row.bottom {
  grid-template-columns: 1fr;
  max-width: 280px;
  margin-inline: auto;
  width: 100%;
}

.pad {
  position: relative;
  display: grid;
  place-items: center;
  gap: 0.25rem;
  min-height: 96px;
  border-radius: 999px;
  color: #f7faf8;
  overflow: hidden;
  transition: transform 0.12s ease, filter 0.12s ease;
  touch-action: manipulation;
}

.pad .name {
  font-family: var(--font-display);
  font-size: 1.05rem;
  font-weight: 700;
}

.pad .key {
  font-size: 0.72rem;
  letter-spacing: 0.08em;
  opacity: 0.7;
}

.pad.flash {
  transform: scale(0.96);
  filter: brightness(1.15);
}

.ring {
  position: absolute;
  inset: 12%;
  border: 2px solid rgba(255, 255, 255, 0.55);
  border-radius: inherit;
  animation: pulse-ring 0.45s ease-out forwards;
  pointer-events: none;
}

.tom {
  background: radial-gradient(circle at 35% 30%, #d7b48a, #8b5e3c 55%, #5c3a24);
}

.cym {
  background: radial-gradient(circle at 40% 30%, #f0e2a8, #c4a14a 50%, #8a6d2a);
  color: #1c180c;
}

.cym.open {
  background: radial-gradient(circle at 40% 30%, #fff3c4, #d2b056 50%, #9a7828);
}

.drum.snare {
  background: radial-gradient(circle at 40% 28%, #f3f6f8, #b8c2c8 45%, #6d7a80);
  color: #142018;
}

.drum.kick {
  min-height: 120px;
  background: radial-gradient(circle at 40% 28%, #5b6d66, #24332c 48%, #101814);
}

.hint {
  margin: 0;
  color: var(--muted);
  font-size: 0.88rem;
  line-height: 1.55;
}

@media (max-width: 720px) {
  .row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .pad {
    min-height: 88px;
  }

  .drum.kick {
    min-height: 104px;
  }
}
</style>
