<script setup lang="ts">
const { attack, release, releaseAll } = useAudio()

const octave = ref(0) // 0 => C3 base, ±1 C2, +1 C4
/** Click latches; Space is hold-only and OR'd in. */
const latched = ref(false)
const spaceHeld = ref(false)
const sustain = computed(() => latched.value || spaceHeld.value)
const COUNT = 25
const lastNotes = ref<string[]>([])

type Key = { midi: number; note: string; isBlack: boolean; label: string; whiteIndex: number }

/** Semitone offsets from base C for computer keyboard (one octave +) */
const KEY_OFFSETS: Record<string, number> = {
  a: 0,
  w: 1,
  s: 2,
  e: 3,
  d: 4,
  f: 5,
  t: 6,
  g: 7,
  y: 8,
  h: 9,
  u: 10,
  j: 11,
  k: 12,
  o: 13,
  l: 14,
  p: 15,
  ';': 16,
  "'": 17,
}

function midiToNote(midi: number) {
  const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
  return `${names[midi % 12]}${Math.floor(midi / 12) - 1}`
}

const baseMidi = computed(() => 48 + octave.value * 12)

const keys = computed(() => {
  const whites: Key[] = []
  const blacks: Key[] = []
  let whiteIndex = 0
  for (let i = 0; i < COUNT; i++) {
    const midi = baseMidi.value + i
    const note = midiToNote(midi)
    const isBlack = note.includes('#')
    const key: Key = { midi, note, isBlack, label: note.replace(/\d/g, ''), whiteIndex }
    if (isBlack) {
      key.whiteIndex = whiteIndex - 1
      blacks.push(key)
    } else {
      whites.push(key)
      whiteIndex++
    }
  }
  return { whites, blacks }
})

const active = reactive(new Set<string>())
const sustained = reactive(new Set<string>())

function velocityFromEvent(e: PointerEvent, el: HTMLElement) {
  if (e.pressure > 0 && e.pressure < 1) return 0.25 + e.pressure * 0.75
  const rect = el.getBoundingClientRect()
  const y = (e.clientY - rect.top) / rect.height
  // Hit closer to the tip of the key (lower on white / farther) = softer, near front = louder
  return clamp(1 - y * 0.55, 0.35, 1)
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n))
}

function pushNoteLabel(note: string) {
  lastNotes.value = [...lastNotes.value.slice(-7), note]
}

function press(note: string, velocity = 0.85) {
  if (active.has(note)) return
  active.add(note)
  sustained.delete(note)
  pushNoteLabel(note)
  attack('piano', note, velocity)
}


function up(note: string) {
  if (!active.has(note)) return
  active.delete(note)
  if (sustain.value) {
    sustained.add(note)
    return
  }
  release('piano', note)
}

function releaseSustainedNotes() {
  for (const n of [...sustained]) {
    release('piano', n)
    sustained.delete(n)
  }
}

watch(sustain, (on, wasOn) => {
  if (wasOn && !on) releaseSustainedNotes()
})

function toggleLatch() {
  latched.value = !latched.value
}

function onPointerDown(note: string, e: PointerEvent) {
  const el = e.currentTarget as HTMLElement
  el.setPointerCapture?.(e.pointerId)
  press(note, velocityFromEvent(e, el))
}

function shiftOctave(delta: number) {
  const next = octave.value + delta
  if (next < -1 || next > 2) return
  for (const n of [...active]) up(n)
  if (sustain.value) {
    for (const n of [...sustained]) {
      release('piano', n)
      sustained.delete(n)
    }
  }
  octave.value = next
}

function isFormField(target: EventTarget | null) {
  return target instanceof HTMLElement && !!target.closest('input, textarea, select')
}

function onKeyDown(e: KeyboardEvent) {
  if (e.code === 'Space') {
    if (isFormField(e.target)) return
    e.preventDefault()
    if (!e.repeat) spaceHeld.value = true
    return
  }
  if (e.key === 'z' && !e.repeat) {
    e.preventDefault()
    shiftOctave(-1)
    return
  }
  if (e.key === 'x' && !e.repeat) {
    e.preventDefault()
    shiftOctave(1)
    return
  }
  if (e.repeat) return
  const off = KEY_OFFSETS[e.key.toLowerCase()]
  if (off == null) return
  e.preventDefault()
  press(midiToNote(baseMidi.value + off), 0.88)
}

function onKeyUp(e: KeyboardEvent) {
  if (e.code === 'Space') {
    if (isFormField(e.target)) return
    e.preventDefault()
    spaceHeld.value = false
    return
  }
  const off = KEY_OFFSETS[e.key.toLowerCase()]
  if (off == null) return
  up(midiToNote(baseMidi.value + off))
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown)
  window.removeEventListener('keyup', onKeyUp)
  releaseAll('piano')
  active.clear()
  sustained.clear()
})

function blackStyle(key: Key) {
  const w = 100 / keys.value.whites.length
  return {
    left: `${(key.whiteIndex + 0.72) * w}%`,
    width: `${w * 0.62}%`,
  }
}

const rangeLabel = computed(() => {
  const start = midiToNote(baseMidi.value)
  const end = midiToNote(baseMidi.value + COUNT - 1)
  return `${start} – ${end}`
})
</script>

<template>
  <div class="wrap">
    <div class="toolbar">
      <div class="oct">
        <button type="button" :disabled="octave <= -1" @click="shiftOctave(-1)">八度 −</button>
        <span>{{ rangeLabel }}</span>
        <button type="button" :disabled="octave >= 2" @click="shiftOctave(1)">八度 +</button>
      </div>
      <button
        type="button"
        class="pedal"
        :class="{ on: sustain }"
        :aria-pressed="latched"
        title="点击开关；也可按住空格"
        @click="toggleLatch"
        @keydown.space.prevent.stop="toggleLatch"
      >
        延音踏板 {{ sustain ? '开' : '关' }}
      </button>
    </div>

    <p v-if="lastNotes.length" class="now-playing" aria-live="polite">
      {{ lastNotes.join(' · ') }}
    </p>

    <div class="board" role="group" aria-label="钢琴键盘">
      <button
        v-for="key in keys.whites"
        :key="key.note"
        type="button"
        class="white"
        :class="{ on: active.has(key.note) || sustained.has(key.note) }"
        :aria-label="key.note"
        @pointerdown.prevent="onPointerDown(key.note, $event)"
        @pointerup="up(key.note)"
        @pointercancel="up(key.note)"
      >
        <span>{{ key.label }}</span>
      </button>

      <button
        v-for="key in keys.blacks"
        :key="key.note"
        type="button"
        class="black"
        :class="{ on: active.has(key.note) || sustained.has(key.note) }"
        :style="blackStyle(key)"
        :aria-label="key.note"
        @pointerdown.prevent="onPointerDown(key.note, $event)"
        @pointerup="up(key.note)"
        @pointercancel="up(key.note)"
      />
    </div>
    <p class="hint">键根更响 · 点延音可锁定 · 空格按住也可 · Z/X 八度 · 电脑键 A–'</p>
  </div>
</template>

<style scoped>
.wrap {
  display: grid;
  gap: 0.9rem;
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  align-items: center;
  justify-content: space-between;
}

.oct {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
}

.oct button,
.pedal {
  padding: 0.45rem 0.85rem;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--panel);
  font-size: 0.85rem;
  font-weight: 600;
}

.oct button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.oct span {
  font-variant-numeric: tabular-nums;
  font-size: 0.9rem;
  color: var(--ink-soft);
  min-width: 7rem;
  text-align: center;
}

.pedal.on {
  background: var(--accent);
  border-color: transparent;
  color: #fff8f5;
  box-shadow: 0 0 0 3px rgba(232, 93, 59, 0.22);
}

.now-playing {
  margin: 0;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--teal);
  letter-spacing: 0.02em;
}

.board {
  position: relative;
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  height: var(--piano-h);
  border-radius: 14px;
  overflow: hidden;
  background: linear-gradient(180deg, #1a2420, #0f1613);
  box-shadow: var(--shadow);
  touch-action: none;
  user-select: none;
}

@media (max-width: 720px) {
  .board {
    border-radius: 10px;
  }

  .oct button,
  .pedal {
    padding: 0.28rem 0.55rem;
    font-size: 0.72rem;
  }

  .oct span {
    font-size: 0.72rem;
    min-width: 4.8rem;
  }

  .white span {
    bottom: 0.28rem;
    font-size: 0.55rem;
  }

  .now-playing {
    font-size: 0.72rem;
  }

  .hint {
    display: none;
  }
}

.white {
  position: relative;
  z-index: 1;
  border-right: 1px solid rgba(20, 32, 24, 0.12);
  background: linear-gradient(180deg, #fbfcfd, #e7ecef);
  transition: background 0.08s ease, transform 0.08s ease;
}

.white span {
  position: absolute;
  bottom: 0.7rem;
  left: 50%;
  transform: translateX(-50%);
  font-size: 0.72rem;
  color: var(--muted);
  pointer-events: none;
}

.white.on {
  background: linear-gradient(180deg, #fff4ef, #f2cfc2);
  transform: translateY(1px);
}

.black {
  position: absolute;
  top: 0;
  z-index: 2;
  height: 58%;
  border-radius: 0 0 6px 6px;
  background: linear-gradient(180deg, #2a3530, #101612);
  box-shadow: 0 8px 14px rgba(0, 0, 0, 0.35);
  transition: background 0.08s ease, transform 0.08s ease;
}

.black.on {
  background: linear-gradient(180deg, var(--accent), #8b3a28);
  transform: translateY(2px);
}

.hint {
  margin: 0;
  color: var(--muted);
  font-size: 0.88rem;
}
</style>
