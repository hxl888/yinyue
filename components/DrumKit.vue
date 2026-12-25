<script setup lang="ts">
import { DRUM_KITS, type DrumKitId } from '~/utils/samples'
import { useAudio } from '~/composables/useAudio'

const { hitDrum, loadDrumKit, activeDrumKit, loading } = useAudio()

const pads = [
  { id: 'crash', label: '吊镲', class: 'cym crash', key: 'g', slot: 'crash' },
  { id: 'ride', label: '叮叮镲', class: 'cym ride', key: 'h', slot: 'ride' },
  { id: 'hatClosed', label: '闭踩镲', class: 'cym hat', key: 'f', slot: 'hat', sample: 'hihat' },
  { id: 'hatOpen', label: '开踩镲', class: 'cym open', key: 'v', slot: 'open' },
  { id: 'tom1', label: '高通', class: 'tom high', key: 'r', slot: 'tom1' },
  { id: 'tom2', label: '中通', class: 'tom mid', key: 't', slot: 'tom2' },
  { id: 'snare', label: '军鼓', class: 'drum snare', key: 'd', slot: 'snare' },
  { id: 'tom3', label: '低通', class: 'tom low', key: 'y', slot: 'floor' },
  { id: 'kick', label: '底鼓', class: 'drum kick', key: ' ', slot: 'kick' },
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

function syncH5() {
  isH5.value = !!mql?.matches
}

function keyLabel(key: string) {
  return key === ' ' ? 'Space' : key.toUpperCase()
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
      <div class="stage-glow" aria-hidden="true" />
      <div class="rug" aria-hidden="true" />
      <div class="hardware" aria-hidden="true">
        <span class="stand s-hat" />
        <span class="stand s-crash" />
        <span class="stand s-ride" />
        <span class="rack" />
      </div>

      <button
        v-for="pad in pads"
        :key="pad.id"
        type="button"
        class="pad"
        :class="[pad.class, pad.slot, { flash: flashing.has(pad.id) }]"
        :aria-label="pad.label"
        @pointerdown.prevent="onPadPointer(pad.id, $event)"
      >
        <span class="shell" aria-hidden="true" />
        <span class="hoop" aria-hidden="true" />
        <span class="head" aria-hidden="true" />
        <span class="bell" aria-hidden="true" />
        <span class="name">{{ pad.label }}</span>
        <span v-if="!isH5" class="key">{{ keyLabel(pad.key) }}</span>
        <span v-if="flashing.has(pad.id)" class="ring" aria-hidden="true" />
      </button>
    </div>

    <p v-if="!isH5" class="hint">
      布局按真鼓台：左踩镲、中通鼓、右叮叮；底鼓居中。中心敲更响，边缘更轻。
      闭踩镲 F · 开踩镲 V · 吊镲 G · 叮叮镲 H · Shift+键 加重。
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

/* —— Kit stage: bird’s-eye drum set —— */
.stage {
  --stage-h: clamp(320px, 52vw, 420px);
  position: relative;
  isolation: isolate;
  height: var(--stage-h);
  border-radius: calc(var(--radius) + 6px);
  overflow: hidden;
  background:
    radial-gradient(ellipse 70% 55% at 50% 18%, rgba(255, 255, 255, 0.1), transparent 55%),
    linear-gradient(168deg, #3a2a22 0%, #1a1410 42%, #0c0a09 100%);
  box-shadow: var(--shadow);
  border: 1px solid rgba(255, 255, 255, 0.07);
}

.stage-glow {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 50% 72%, rgba(232, 93, 59, 0.12), transparent 42%),
    radial-gradient(circle at 18% 30%, rgba(192, 160, 72, 0.1), transparent 35%),
    radial-gradient(circle at 82% 28%, rgba(192, 160, 72, 0.1), transparent 35%);
  pointer-events: none;
  z-index: 0;
}

.rug {
  position: absolute;
  left: 12%;
  right: 12%;
  bottom: 6%;
  height: 38%;
  border-radius: 48% 48% 40% 40%;
  background:
    repeating-linear-gradient(
      90deg,
      rgba(90, 28, 28, 0.55) 0 10px,
      rgba(120, 36, 36, 0.5) 10px 20px
    ),
    radial-gradient(ellipse at 50% 40%, #6e2424, #3a1212 70%);
  box-shadow:
    inset 0 0 0 3px rgba(40, 12, 12, 0.45),
    0 10px 28px rgba(0, 0, 0, 0.35);
  opacity: 0.88;
  pointer-events: none;
  z-index: 0;
}

.hardware {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 1;
}

.stand {
  position: absolute;
  width: 3px;
  background: linear-gradient(180deg, #c8d0d6, #6a747c 55%, #3a4248);
  border-radius: 2px;
  box-shadow: 1px 0 0 rgba(255, 255, 255, 0.2);
}

.stand.s-hat {
  left: 16%;
  top: 22%;
  height: 38%;
}

.stand.s-crash {
  left: 28%;
  top: 8%;
  height: 28%;
  transform: rotate(-8deg);
}

.stand.s-ride {
  right: 18%;
  top: 10%;
  height: 32%;
  transform: rotate(10deg);
}

.rack {
  position: absolute;
  left: 36%;
  right: 36%;
  top: 28%;
  height: 4px;
  border-radius: 4px;
  background: linear-gradient(90deg, transparent, #9aa4ac 18%, #9aa4ac 82%, transparent);
  box-shadow: 0 2px 0 rgba(0, 0, 0, 0.35);
}

.pad {
  position: absolute;
  z-index: 2;
  display: grid;
  place-items: center;
  gap: 0.1rem;
  margin: 0;
  padding: 0;
  color: #f7faf8;
  overflow: visible;
  border: none;
  background: transparent;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
  transition: transform 0.1s ease, filter 0.1s ease;
}

.pad .shell,
.pad .hoop,
.pad .head,
.pad .bell {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
}

.pad .name,
.pad .key {
  position: relative;
  z-index: 3;
}

.pad .name {
  font-family: var(--font-display);
  font-size: clamp(0.72rem, 1.6vw, 0.95rem);
  font-weight: 700;
  letter-spacing: 0.01em;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.45);
}

.pad .key {
  font-size: 0.62rem;
  letter-spacing: 0.08em;
  opacity: 0.62;
}

.pad.flash {
  transform: scale(0.94);
  filter: brightness(1.2);
  z-index: 4;
}

.ring {
  position: absolute;
  inset: 12%;
  border: 2px solid rgba(255, 255, 255, 0.55);
  border-radius: inherit;
  animation: pulse-ring 0.4s ease-out forwards;
  pointer-events: none;
  z-index: 4;
}

@keyframes pulse-ring {
  from {
    transform: scale(0.86);
    opacity: 0.9;
  }
  to {
    transform: scale(1.14);
    opacity: 0;
  }
}

/* —— Slot layout (desktop kit silhouette) —— */
.pad.crash {
  left: 18%;
  top: 3%;
  width: 18%;
  aspect-ratio: 1.55;
}
.pad.ride {
  right: 10%;
  top: 5%;
  width: 20%;
  aspect-ratio: 1.55;
}
.pad.hat {
  left: 4%;
  top: 22%;
  width: 15%;
  aspect-ratio: 1.45;
}
.pad.open {
  left: 7%;
  top: 40%;
  width: 13%;
  aspect-ratio: 1.4;
}
.pad.tom1 {
  left: 32%;
  top: 18%;
  width: 15%;
  aspect-ratio: 1;
}
.pad.tom2 {
  left: 50%;
  top: 16%;
  width: 16%;
  aspect-ratio: 1;
}
.pad.snare {
  left: 26%;
  top: 42%;
  width: 18%;
  aspect-ratio: 1;
}
.pad.floor {
  right: 12%;
  top: 38%;
  width: 19%;
  aspect-ratio: 1;
}
.pad.kick {
  left: 50%;
  bottom: 4%;
  width: 28%;
  aspect-ratio: 1.15;
  transform: translateX(-50%);
}
.pad.kick.flash {
  transform: translateX(-50%) scale(0.96);
}

/* —— Drum skins (toms / snare / kick) —— */
.tom,
.drum {
  border-radius: 50%;
}

.tom .shell,
.drum .shell {
  inset: 6% 4% -4%;
  border-radius: 50%;
  background:
    radial-gradient(circle at 50% 30%, rgba(255, 255, 255, 0.12), transparent 40%),
    linear-gradient(145deg, #a06a3e 0%, #6b3e22 45%, #3a1f10 100%);
  box-shadow: 0 8px 14px rgba(0, 0, 0, 0.45);
}

.tom .hoop,
.drum .hoop {
  inset: 0;
  border-radius: 50%;
  background: transparent;
  box-shadow:
    inset 0 0 0 5px #c5ccd2,
    inset 0 0 0 7px #6a7278,
    0 0 0 1px rgba(0, 0, 0, 0.35);
}

.tom .head,
.drum .head {
  inset: 7%;
  border-radius: 50%;
  background:
    radial-gradient(circle at 32% 28%, rgba(255, 236, 210, 0.55), transparent 38%),
    radial-gradient(circle at 50% 52%, #c8965e 0%, #8b5e3c 55%, #4a2c18 100%);
  box-shadow: inset 0 -10px 18px rgba(0, 0, 0, 0.28);
}

.tom.high .head {
  background:
    radial-gradient(circle at 32% 28%, rgba(255, 236, 210, 0.55), transparent 38%),
    radial-gradient(circle at 50% 52%, #d4a56e 0%, #966640 55%, #52301a 100%);
}

.tom.low .head {
  background:
    radial-gradient(circle at 32% 28%, rgba(255, 236, 210, 0.48), transparent 38%),
    radial-gradient(circle at 50% 52%, #b88855 0%, #7a5232 55%, #3e2414 100%);
}

.drum.snare .shell {
  background:
    radial-gradient(circle at 50% 30%, rgba(255, 255, 255, 0.2), transparent 40%),
    linear-gradient(145deg, #d8dee2 0%, #8a949a 48%, #3e484e 100%);
}

.drum.snare .head {
  background:
    radial-gradient(circle at 34% 28%, rgba(255, 255, 255, 0.72), transparent 40%),
    radial-gradient(circle at 50% 52%, #f2f5f7 0%, #aeb8be 50%, #5a686e 100%);
  color: #142018;
}

.drum.snare {
  color: #142018;
}

.drum.snare .name {
  text-shadow: none;
}

.drum.kick .shell {
  inset: 4% 2% -2%;
  background:
    radial-gradient(circle at 50% 25%, rgba(255, 255, 255, 0.1), transparent 42%),
    linear-gradient(160deg, #5a4030 0%, #2a1c14 50%, #120c08 100%);
}

.drum.kick .hoop {
  box-shadow:
    inset 0 0 0 6px #b8c0c6,
    inset 0 0 0 9px #5a6268,
    0 0 0 1px rgba(0, 0, 0, 0.4);
}

.drum.kick .head {
  inset: 8%;
  background:
    radial-gradient(circle at 36% 30%, rgba(255, 255, 255, 0.2), transparent 40%),
    radial-gradient(circle at 50% 55%, #6a7a72 0%, #2a3830 48%, #0c1210 100%);
  box-shadow:
    inset 0 0 0 1px rgba(255, 255, 255, 0.08),
    inset 0 -14px 22px rgba(0, 0, 0, 0.35);
}

.drum.kick .bell {
  /* badge / port feel */
  inset: 32% 34%;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.18);
  background: radial-gradient(circle at 40% 35%, rgba(255, 255, 255, 0.12), transparent 60%);
  opacity: 0.85;
}

/* —— Cymbals —— */
.cym {
  border-radius: 50%;
  color: #1c180c;
}

.cym .shell {
  display: none;
}

.cym .hoop {
  inset: -2%;
  border-radius: 50%;
  background:
    radial-gradient(circle at 50% 50%, transparent 28%, rgba(90, 60, 10, 0.35) 29%, transparent 32%),
    conic-gradient(from 20deg, #e8d48a, #b8923a, #f0e2a8, #8a6820, #d4b45a, #e8d48a);
  box-shadow:
    0 6px 14px rgba(0, 0, 0, 0.4),
    inset 0 1px 0 rgba(255, 255, 255, 0.45);
  opacity: 0.95;
}

.cym .head {
  inset: 8%;
  border-radius: 50%;
  background:
    radial-gradient(circle at 38% 30%, rgba(255, 255, 230, 0.75), transparent 42%),
    radial-gradient(circle at 50% 55%, #f0e2a8 0%, #c4a14a 48%, #7a5e22 100%);
  box-shadow: inset 0 -6px 12px rgba(80, 50, 10, 0.25);
}

.cym .bell {
  inset: 38%;
  border-radius: 50%;
  background:
    radial-gradient(circle at 40% 35%, #fff8d0, #d4b050 55%, #8a6818 100%);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
}

.cym .name {
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.35);
}

.cym.open .hoop,
.cym.open .head {
  filter: brightness(1.08);
}

.cym.hat .hoop {
  transform: scaleY(0.88);
}

.hint {
  margin: 0;
  color: var(--muted);
  font-size: 0.88rem;
  line-height: 1.55;
}

/* —— H5：紧凑真鼓台，仍可点 —— */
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
  --stage-h: min(58vw, 280px);
  border-radius: 14px;
}

.kit.is-h5 .rug {
  left: 8%;
  right: 8%;
  bottom: 4%;
  height: 42%;
}

.kit.is-h5 .pad .name {
  font-size: 0.68rem;
}

.kit.is-h5 .pad .key {
  display: none;
}

.kit.is-h5 .tom .hoop,
.kit.is-h5 .drum .hoop {
  box-shadow:
    inset 0 0 0 3px #c5ccd2,
    inset 0 0 0 4px #6a7278,
    0 0 0 1px rgba(0, 0, 0, 0.35);
}

.kit.is-h5 .pad.crash {
  left: 16%;
  top: 2%;
  width: 20%;
}
.kit.is-h5 .pad.ride {
  right: 8%;
  top: 3%;
  width: 22%;
}
.kit.is-h5 .pad.hat {
  left: 2%;
  top: 20%;
  width: 17%;
}
.kit.is-h5 .pad.open {
  left: 4%;
  top: 40%;
  width: 15%;
}
.kit.is-h5 .pad.tom1 {
  left: 30%;
  top: 16%;
  width: 17%;
}
.kit.is-h5 .pad.tom2 {
  left: 50%;
  top: 14%;
  width: 18%;
}
.kit.is-h5 .pad.snare {
  left: 24%;
  top: 40%;
  width: 20%;
}
.kit.is-h5 .pad.floor {
  right: 8%;
  top: 36%;
  width: 21%;
}
.kit.is-h5 .pad.kick {
  width: 32%;
  bottom: 2%;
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
    --stage-h: min(58vw, 280px);
    border-radius: 14px;
  }

  .pad .name {
    font-size: 0.68rem;
  }

  .pad .key {
    display: none;
  }

  .hint {
    display: none;
  }
}
</style>
