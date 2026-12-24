<script setup lang="ts">
const { playNote } = useAudio()

const OPEN = ['E1', 'A1', 'D2', 'G2'] as const
const LABELS = ['E', 'A', 'D', 'G']
const FRETS = 12
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

function parseNote(note: string) {
  const m = note.match(/^([A-G]#?)(-?\d+)$/)!
  return { name: m[1], octave: Number(m[2]) }
}

function transpose(note: string, semitones: number) {
  const { name, octave } = parseNote(note)
  const absolute = octave * 12 + NOTE_NAMES.indexOf(name) + semitones
  return `${NOTE_NAMES[((absolute % 12) + 12) % 12]}${Math.floor(absolute / 12)}`
}

const lit = ref<string | null>(null)

const riffs = [
  {
    name: 'Walking E',
    tip: '爵士行走低音',
    notes: ['E1', 'G1', 'A1', 'B1', 'A1', 'G1', 'E1', 'D1'],
  },
  {
    name: 'Groove Am',
    tip: '流行 Am 律动',
    notes: ['A1', 'A1', 'E1', 'G1', 'A1', 'C2', 'A1', 'E1'],
  },
  {
    name: 'Root–5th',
    tip: '摇滚根音–五度',
    notes: ['E1', 'B1', 'E1', 'B1', 'E1', 'D1', 'E1', 'B1'],
  },
]

function pluck(stringIndex: number, fret: number, velocity = 0.92) {
  const note = transpose(OPEN[stringIndex], fret)
  lit.value = `${stringIndex}-${fret}`
  playNote('bass', note, '8n', velocity)
  window.setTimeout(() => {
    if (lit.value === `${stringIndex}-${fret}`) lit.value = null
  }, 160)
}

function playRiff(notes: string[]) {
  notes.forEach((note, i) => {
    window.setTimeout(() => {
      // slight ghost on offbeats
      const vel = i % 2 === 0 ? 0.95 : 0.7
      playNote('bass', note, '8n', vel)
    }, i * 220)
  })
}
</script>

<template>
  <div class="board">
    <div class="riffs">
      <span class="label">练习短句</span>
      <button v-for="r in riffs" :key="r.name" type="button" :title="r.tip" @click="playRiff(r.notes)">
        {{ r.name }}
      </button>
    </div>

    <div class="neck-wrap">
      <div class="string-labels" aria-hidden="true">
        <span v-for="s in LABELS" :key="s">{{ s }}</span>
      </div>
      <div class="neck" role="group" aria-label="贝斯指板 · 标准调弦 EADG">
        <div v-for="fret in FRETS + 1" :key="fret" class="fret-col">
          <button
            v-for="(_, stringIndex) in OPEN"
            :key="`${stringIndex}-${fret - 1}`"
            type="button"
            class="dot"
            :class="{ on: lit === `${stringIndex}-${fret - 1}` }"
            :aria-label="`${LABELS[stringIndex]} 弦 ${fret - 1} 品`"
            @pointerdown.prevent="pluck(stringIndex, fret - 1)"
          />
          <span v-if="[3, 5, 7, 9, 12].includes(fret - 1)" class="marker">{{ fret - 1 }}</span>
        </div>
      </div>
    </div>
    <p class="hint">
      四弦 E–A–D–G。先锁根音与五度，再练 Walking；配合节拍器 80–110 BPM 最容易稳住时值。
    </p>
  </div>
</template>

<style scoped>
.board {
  display: grid;
  gap: 1rem;
}

.riffs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
}

.label {
  font-size: 0.85rem;
  color: var(--muted);
}

.riffs button {
  padding: 0.5rem 0.9rem;
  border-radius: 999px;
  background: var(--panel);
  border: 1px solid var(--line);
  font-weight: 600;
}

.neck-wrap {
  display: grid;
  grid-template-columns: 28px minmax(0, 1fr);
  gap: 0.35rem;
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
}

.string-labels {
  display: grid;
  grid-template-rows: repeat(4, 1fr);
  padding: 1.35rem 0;
  font-size: 0.75rem;
  font-weight: 700;
  color: #1f4e6b;
  align-items: center;
  justify-items: center;
}

.neck {
  display: grid;
  grid-template-columns: repeat(13, var(--bass-col));
  gap: 0;
  padding: 1.2rem 0.8rem 1.5rem;
  border-radius: var(--radius);
  background: linear-gradient(100deg, #1a2a36, #243f52 40%, #1c3344);
  box-shadow: var(--shadow);
  overflow-x: auto;
  overflow-y: hidden;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior-x: contain;
  scrollbar-width: thin;
  min-width: 0;
}

@media (max-width: 720px) {
  .neck-wrap {
    grid-template-columns: 24px minmax(0, 1fr);
    gap: 0.3rem;
  }

  .string-labels {
    padding: 0.85rem 0 1.1rem;
    font-size: 0.72rem;
  }

  .neck {
    padding: 0.9rem 0.55rem 1.2rem;
    border-radius: 12px;
    mask-image: none;
  }

  .fret-col {
    width: var(--bass-col);
    min-width: var(--bass-col);
    gap: 0.4rem;
    padding: 0.15rem 0.12rem;
  }

  .dot {
    height: var(--bass-dot);
    min-height: var(--bass-dot);
  }

  .marker {
    bottom: -1rem;
    font-size: 0.65rem;
  }

  .hint {
    display: none;
  }

  .riffs button {
    padding: 0.32rem 0.65rem;
    font-size: 0.78rem;
  }
}

.fret-col {
  position: relative;
  display: grid;
  grid-template-rows: repeat(4, 1fr);
  gap: 0.55rem;
  padding: 0.2rem 0.2rem;
  border-right: 1px solid rgba(180, 210, 230, 0.25);
  min-width: var(--bass-col);
}

.dot {
  height: var(--bass-dot);
  min-height: var(--bass-dot);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.12);
  touch-action: manipulation;
}

.dot.on {
  background: #4fa3d1;
  box-shadow: 0 0 0 3px rgba(79, 163, 209, 0.35);
}

.marker {
  position: absolute;
  bottom: -1.05rem;
  left: 50%;
  transform: translateX(-50%);
  font-size: 0.68rem;
  color: rgba(200, 220, 235, 0.7);
}

.hint {
  margin: 0;
  color: var(--muted);
  font-size: 0.88rem;
  line-height: 1.55;
}
</style>
