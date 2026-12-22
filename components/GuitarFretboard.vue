<script setup lang="ts">
import { GUITAR_PROGS } from '~/utils/guitarDemos'

const { playNote } = useAudio()

const OPEN = ['E2', 'A2', 'D3', 'G3', 'B3', 'E4'] as const
const STRING_LABELS = ['E', 'A', 'D', 'G', 'B', 'e']
const FRETS = 12
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

function parseNote(note: string) {
  const m = note.match(/^([A-G]#?)(-?\d+)$/)
  if (!m) return { name: 'C', octave: 4 }
  return { name: m[1], octave: Number(m[2]) }
}

function transpose(note: string, semitones: number) {
  const { name, octave } = parseNote(note)
  const absolute = octave * 12 + NOTE_NAMES.indexOf(name) + semitones
  return `${NOTE_NAMES[((absolute % 12) + 12) % 12]}${Math.floor(absolute / 12)}`
}

const CHORDS: { name: string; frets: (number | null)[]; tip: string }[] = [
  { name: 'Em', frets: [0, 2, 2, 0, 0, 0], tip: '入门最稳的小调' },
  { name: 'Am', frets: [null, 0, 2, 2, 1, 0], tip: '流行万用小调' },
  { name: 'C', frets: [null, 3, 2, 0, 1, 0], tip: '明亮大调' },
  { name: 'G', frets: [3, 2, 0, 0, 0, 3], tip: '民谣经典' },
  { name: 'D', frets: [null, null, 0, 2, 3, 2], tip: '高位响亮' },
  { name: 'Dm', frets: [null, null, 0, 2, 3, 1], tip: '略带忧郁' },
  { name: 'E', frets: [0, 2, 2, 1, 0, 0], tip: '摇滚底色' },
  { name: 'F', frets: [1, 3, 3, 2, 1, 1], tip: '流行四和弦常用' },
]

const lit = ref<string | null>(null)
const activeChord = ref<(typeof CHORDS)[number] | null>(null)
const strumDir = ref<'down' | 'up'>('down')
const capo = ref(0)
const progPlaying = ref(false)
let progToken = 0

const soundingHint = computed(() => {
  if (!activeChord.value || capo.value === 0) return null
  return `指型 ${activeChord.value.name} + Capo ${capo.value} → 实际音高升高 ${capo.value} 半音`
})

function isChordDot(stringIndex: number, fret: number) {
  if (!activeChord.value) return false
  const shape = activeChord.value.frets[stringIndex]
  if (shape == null) return false
  // Shape frets are relative to capo
  return shape === fret - capo.value && fret >= capo.value
}

function pluck(stringIndex: number, fret: number, velocity = 0.88, whenMs = 0) {
  if (fret > 0 && fret < capo.value) return
  const relative = Math.max(0, fret - capo.value)
  const note = transpose(OPEN[stringIndex], relative + capo.value)
  window.setTimeout(() => {
    lit.value = `${stringIndex}-${fret}`
    playNote('guitar', note, '4n', velocity)
    window.setTimeout(() => {
      if (lit.value === `${stringIndex}-${fret}`) lit.value = null
    }, 160)
  }, whenMs)
}

function strum(chord: (typeof CHORDS)[number], dir: 'down' | 'up' = strumDir.value) {
  activeChord.value = chord
  const order =
    dir === 'down'
      ? chord.frets.map((fret, i) => ({ i, fret }))
      : chord.frets.map((fret, i) => ({ i, fret })).reverse()

  let delay = 0
  order.forEach(({ i, fret }, idx) => {
    if (fret == null) return
    const absFret = fret + capo.value
    const jitter = Math.random() * 8
    const vel = dir === 'down' ? 0.92 - idx * 0.04 : 0.72 + idx * 0.035
    pluck(i, absFret, Math.min(1, Math.max(0.4, vel)), delay + jitter)
    delay += 28 + Math.random() * 10
  })
}

const selectedProgId = ref(GUITAR_PROGS[0]?.id ?? '')

const selectedProg = computed(() => GUITAR_PROGS.find((p) => p.id === selectedProgId.value))

async function playProgression() {
  if (progPlaying.value) {
    stopProgression()
    return
  }
  const prog = selectedProg.value
  if (!prog) return
  const token = ++progToken
  progPlaying.value = true
  try {
    for (const name of prog.chords) {
      if (token !== progToken) return
      const chord = CHORDS.find((c) => c.name === name)
      if (!chord) continue
      strum(chord, 'down')
      await new Promise((r) => setTimeout(r, 850))
      if (token !== progToken) return
      strum(chord, 'up')
      await new Promise((r) => setTimeout(r, 420))
      if (token !== progToken) return
      strum(chord, 'down')
      await new Promise((r) => setTimeout(r, 850))
    }
  } finally {
    if (token === progToken) progPlaying.value = false
  }
}

function stopProgression() {
  progToken++
  progPlaying.value = false
}

onBeforeUnmount(stopProgression)
</script>

<template>
  <div class="board">
    <div class="chords">
      <span class="label">常用和弦</span>
      <button
        v-for="c in CHORDS"
        :key="c.name"
        type="button"
        :class="{ on: activeChord?.name === c.name }"
        :title="c.tip"
        @click="strum(c)"
      >
        {{ c.name }}
      </button>
      <div class="strum-toggle" role="group" aria-label="扫弦方向">
        <button type="button" :class="{ on: strumDir === 'down' }" @click="strumDir = 'down'">↓ 下扫</button>
        <button type="button" :class="{ on: strumDir === 'up' }" @click="strumDir = 'up'">↑ 上扫</button>
      </div>
    </div>

    <div class="progs" role="group" aria-label="和弦进行练习">
      <span class="label">和弦进行</span>
      <select v-model="selectedProgId" class="prog-select" :disabled="progPlaying" :title="selectedProg?.tip">
        <option v-for="p in GUITAR_PROGS" :key="p.id" :value="p.id">{{ p.name }}</option>
      </select>
      <button type="button" class="prog-play" :class="{ on: progPlaying }" @click="playProgression">
        {{ progPlaying ? '停止' : '练习' }}
      </button>
      <em v-if="selectedProg?.tip" class="prog-tip">{{ selectedProg.tip }}</em>
    </div>

    <div class="capo-row">
      <span class="label">Capo</span>
      <input v-model.number="capo" type="range" min="0" max="7" step="1" />
      <em>{{ capo === 0 ? '无' : `${capo} 品` }}</em>
      <p v-if="soundingHint" class="capo-hint">{{ soundingHint }}</p>
    </div>

    <div class="neck-wrap">
      <div class="string-labels" aria-hidden="true">
        <span v-for="s in STRING_LABELS" :key="s">{{ s }}</span>
      </div>
      <div class="neck" role="group" aria-label="吉他指板 · 标准调弦 EADGBe">
        <div class="nut" aria-hidden="true" />
        <div
          v-for="fret in FRETS + 1"
          :key="fret"
          class="fret-col"
          :class="{ capo: fret - 1 === capo && capo > 0 }"
        >
          <button
            v-for="(_, stringIndex) in OPEN"
            :key="`${stringIndex}-${fret - 1}`"
            type="button"
            class="dot"
            :class="{
              on: lit === `${stringIndex}-${fret - 1}`,
              chord: isChordDot(stringIndex, fret - 1),
              muted: fret - 1 > 0 && fret - 1 < capo,
            }"
            :disabled="fret - 1 > 0 && fret - 1 < capo"
            :aria-label="`${STRING_LABELS[stringIndex]} 弦 ${fret - 1} 品`"
            @pointerdown.prevent="pluck(stringIndex, fret - 1)"
          />
          <span v-if="[3, 5, 7, 9, 12].includes(fret - 1)" class="marker">{{ fret - 1 }}</span>
        </div>
      </div>
    </div>
    <p class="hint">
      标准调弦 E–A–D–G–B–e。选和弦会点亮指法；Capo 升高调性。示范进行可听上海滩风、月亮代表我的心等。
    </p>
  </div>
</template>

<style scoped>
.board {
  display: grid;
  gap: 1rem;
}

.chords,
.capo-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.label {
  font-size: 0.85rem;
  color: var(--muted);
  margin-right: 0.25rem;
}

.chords > button,
.strum-toggle button {
  padding: 0.5rem 0.9rem;
  border-radius: 999px;
  background: var(--panel);
  border: 1px solid var(--line);
  font-weight: 600;
}

.chords > button.on,
.strum-toggle button.on {
  background: var(--wood);
  border-color: transparent;
  color: #fff8f0;
}

.strum-toggle {
  display: inline-flex;
  gap: 0.3rem;
  margin-left: 0.4rem;
}

.progs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 0.65rem;
  padding: 0.65rem 0.85rem;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.45);
  border: 1px solid var(--line);
}

.prog-select {
  appearance: none;
  -webkit-appearance: none;
  flex: 1 1 10rem;
  min-width: 0;
  min-height: 2.35rem;
  padding: 0.35rem 2rem 0.35rem 0.8rem;
  border-radius: 999px;
  border: 1.5px solid var(--line);
  background-color: var(--panel-solid);
  background-image:
    linear-gradient(45deg, transparent 50%, var(--ink-soft) 50%),
    linear-gradient(135deg, var(--ink-soft) 50%, transparent 50%);
  background-position:
    calc(100% - 14px) calc(50% - 2px),
    calc(100% - 9px) calc(50% - 2px);
  background-size: 5px 5px, 5px 5px;
  background-repeat: no-repeat;
  color: var(--ink);
  font: inherit;
  font-size: 0.86rem;
  font-weight: 600;
}

.prog-select:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.prog-play {
  flex-shrink: 0;
  min-height: 2.35rem;
  padding: 0.4rem 1rem;
  border-radius: 999px;
  background: var(--wood);
  color: #fff8f0;
  font-weight: 700;
  font-size: 0.86rem;
}

.prog-play.on {
  background: var(--accent);
}

.prog-tip {
  width: 100%;
  font-style: normal;
  font-size: 0.76rem;
  color: var(--muted);
}

.capo-row input[type='range'] {
  width: 140px;
  accent-color: var(--wood);
}

.capo-row em {
  font-style: normal;
  font-weight: 700;
  min-width: 2.5rem;
}

.capo-hint {
  margin: 0;
  width: 100%;
  font-size: 0.82rem;
  color: var(--wood);
}

.neck-wrap {
  display: grid;
  grid-template-columns: 28px 1fr;
  gap: 0.35rem;
  align-items: stretch;
}

.string-labels {
  display: grid;
  grid-template-rows: repeat(6, 1fr);
  padding: 1.3rem 0 1.6rem;
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--wood);
  align-items: center;
  justify-items: center;
}

.neck {
  display: grid;
  grid-template-columns: 10px repeat(13, minmax(0, 1fr));
  gap: 0;
  padding: 1.1rem 0.8rem 1.4rem;
  border-radius: var(--radius);
  background: linear-gradient(90deg, #6e4228, #a06a3d 18%, #c48952 50%, #8b5e3c 82%, #5c3a24);
  box-shadow: var(--shadow);
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: thin;
}

@media (max-width: 720px) {
  .neck {
    mask-image: linear-gradient(90deg, #000 0, #000 calc(100% - 22px), transparent);
  }
}

.nut {
  background: linear-gradient(180deg, #f2e8d5, #d8c4a0);
  border-radius: 4px;
}

.fret-col {
  position: relative;
  display: grid;
  grid-template-rows: repeat(6, 1fr);
  gap: 0.35rem;
  padding: 0.2rem 0.15rem;
  border-right: 2px solid rgba(240, 220, 180, 0.55);
  min-width: 42px;
}

.fret-col.capo {
  background: rgba(255, 245, 220, 0.22);
  box-shadow: inset 0 0 0 2px rgba(255, 230, 180, 0.65);
}

.dot {
  height: 28px;
  min-height: 28px;
  border-radius: 999px;
  background: rgba(20, 20, 20, 0.18);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.12);
  transition: background 0.12s ease, transform 0.12s ease;
  touch-action: manipulation;
}

@media (max-width: 720px) {
  .dot {
    height: 34px;
    min-height: 34px;
  }

  .fret-col {
    min-width: 48px;
    gap: 0.45rem;
  }

  .neck {
    padding: 1rem 0.65rem 1.5rem;
  }
}

.dot:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.22);
}

.dot.on {
  background: var(--accent);
  transform: scale(1.08);
}

.dot.chord {
  box-shadow: inset 0 0 0 2px #fff2d8, 0 0 0 2px rgba(232, 93, 59, 0.55);
  background: rgba(232, 93, 59, 0.55);
}

.dot.muted {
  opacity: 0.25;
  cursor: not-allowed;
}

.marker {
  position: absolute;
  bottom: -1.1rem;
  left: 50%;
  transform: translateX(-50%);
  font-size: 0.7rem;
  color: rgba(255, 245, 230, 0.75);
}

.hint {
  margin: 0;
  color: var(--muted);
  font-size: 0.88rem;
  line-height: 1.55;
}
</style>
