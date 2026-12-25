<script setup lang="ts">
import { useAudio } from '~/composables/useAudio'

const { hitDrum, bpm, ensureTransport, getTone, metroOn, stopMetronome } = useAudio()

const STEPS = 16
const TRACKS = [
  { id: 'kick', label: '底鼓' },
  { id: 'snare', label: '军鼓' },
  { id: 'hihat', label: '踩镲' },
  { id: 'hatOpen', label: '开镲' },
] as const

type TrackId = (typeof TRACKS)[number]['id']

function emptyGrid(): Record<TrackId, boolean[]> {
  return {
    kick: Array(STEPS).fill(false),
    snare: Array(STEPS).fill(false),
    hihat: Array(STEPS).fill(false),
    hatOpen: Array(STEPS).fill(false),
  }
}

const PRESETS: Record<string, Record<TrackId, number[]>> = {
  rock: {
    kick: [0, 8],
    snare: [4, 12],
    hihat: [0, 2, 4, 6, 8, 10, 12, 14],
    hatOpen: [14],
  },
  hiphop: {
    kick: [0, 7, 10],
    snare: [4, 12],
    hihat: [0, 2, 4, 6, 8, 9, 10, 12, 14],
    hatOpen: [],
  },
  disco: {
    kick: [0, 4, 8, 12],
    snare: [4, 12],
    hihat: [2, 6, 10, 14],
    hatOpen: [6, 14],
  },
}

const grid = reactive(emptyGrid())
const playing = ref(false)
const step = ref(-1)
const activePreset = ref<keyof typeof PRESETS | ''>('rock')
let seqId: number | null = null

function toggleCell(track: TrackId, i: number) {
  grid[track][i] = !grid[track][i]
  activePreset.value = ''
}

/** 再点同一预设 → 清空（取消选中）；换预设则加载 */
function loadPreset(name: keyof typeof PRESETS) {
  if (activePreset.value === name) {
    clearGrid()
    return
  }
  const p = PRESETS[name]
  for (const t of TRACKS) {
    grid[t.id] = Array(STEPS).fill(false)
    for (const i of p[t.id]) grid[t.id][i] = true
  }
  activePreset.value = name
}

function clearGrid() {
  const g = emptyGrid()
  for (const t of TRACKS) grid[t.id] = g[t.id]
  activePreset.value = ''
}

function start() {
  const Tone = getTone()
  if (!Tone || playing.value) return
  if (metroOn.value) stopMetronome()
  ensureTransport()
  Tone.Transport.bpm.value = bpm.value
  let i = 0
  seqId = Tone.Transport.scheduleRepeat((time) => {
    step.value = i
    for (const t of TRACKS) {
      if (grid[t.id][i]) {
        const vel = i % 4 === 0 ? 0.95 : 0.75
        hitDrum(t.id, vel, time)
      }
    }
    i = (i + 1) % STEPS
  }, '16n')
  playing.value = true
}

function stop() {
  const Tone = getTone()
  if (!Tone) return
  if (seqId != null) {
    Tone.Transport.clear(seqId)
    seqId = null
  }
  playing.value = false
  step.value = -1
}

function toggle() {
  if (playing.value) stop()
  else start()
}

watch(bpm, (v) => {
  const Tone = getTone()
  if (Tone) Tone.Transport.bpm.rampTo(v, 0.05)
})

onBeforeUnmount(() => stop())

// default groove
loadPreset('rock')
</script>

<template>
  <div class="seq">
    <div class="head">
      <strong>鼓机</strong>
      <div class="actions">
        <button
          type="button"
          :class="{ preset: activePreset === 'rock' }"
          :aria-pressed="activePreset === 'rock'"
          :title="activePreset === 'rock' ? '再点清空' : '加载摇滚律动'"
          @click="loadPreset('rock')"
        >
          摇滚
        </button>
        <button
          type="button"
          :class="{ preset: activePreset === 'hiphop' }"
          :aria-pressed="activePreset === 'hiphop'"
          :title="activePreset === 'hiphop' ? '再点清空' : '加载嘻哈律动'"
          @click="loadPreset('hiphop')"
        >
          嘻哈
        </button>
        <button
          type="button"
          :class="{ preset: activePreset === 'disco' }"
          :aria-pressed="activePreset === 'disco'"
          :title="activePreset === 'disco' ? '再点清空' : '加载迪斯科律动'"
          @click="loadPreset('disco')"
        >
          迪斯科
        </button>
        <button type="button" class="ghost" @click="clearGrid">清空</button>
        <button type="button" class="play" :class="{ on: playing }" @click="toggle">
          {{ playing ? '停止' : '循环' }}
        </button>
      </div>
    </div>

    <div class="grid" role="grid" aria-label="16 步鼓机">
      <div v-for="t in TRACKS" :key="t.id" class="row" role="row">
        <span class="lab">{{ t.label }}</span>
        <button
          v-for="(_, i) in STEPS"
          :key="i"
          type="button"
          class="cell"
          :class="{ on: grid[t.id][i], now: step === i, beat: i % 4 === 0 }"
          :aria-label="`${t.label} 步 ${i + 1}`"
          :aria-pressed="grid[t.id][i]"
          @click="toggleCell(t.id, i)"
        />
      </div>
    </div>
    <p class="hint">点格子编排；跟工作室 BPM 同步。可先套预设再改。</p>
  </div>
</template>

<style scoped>
.seq {
  margin-top: 0.85rem;
  padding: 0.9rem;
  border-radius: var(--radius);
  background: var(--panel-solid);
  border: 1px solid var(--line);
  box-shadow: 0 8px 24px rgba(20, 32, 24, 0.06);
  display: grid;
  gap: 0.75rem;
}

.head {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  align-items: center;
  justify-content: space-between;
}

.head strong {
  font-family: var(--font-display);
  font-size: 1.15rem;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.actions button {
  padding: 0.4rem 0.75rem;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--panel);
  font-size: 0.8rem;
  font-weight: 600;
}

.actions .ghost {
  color: var(--muted);
}

.actions .preset {
  background: rgba(47, 107, 92, 0.14);
  border-color: rgba(47, 107, 92, 0.35);
  color: var(--teal);
}

.actions .play {
  background: var(--ink);
  border-color: transparent;
  color: #f7faf8;
}

.actions .play.on {
  background: var(--teal);
}

.grid {
  display: grid;
  gap: 0.4rem;
  overflow-x: auto;
}

.row {
  display: grid;
  grid-template-columns: 52px repeat(16, minmax(22px, 1fr));
  gap: 0.28rem;
  align-items: center;
  min-width: 520px;
}

.lab {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--ink-soft);
}

.cell {
  aspect-ratio: 1;
  border-radius: 6px;
  border: 1px solid var(--line);
  background: rgba(255, 255, 255, 0.55);
  transition: background 0.1s ease, transform 0.1s ease;
}

.cell.beat {
  border-color: rgba(47, 107, 92, 0.35);
}

.cell.on {
  background: var(--teal);
  border-color: transparent;
}

.cell.now {
  box-shadow: 0 0 0 2px var(--accent);
  transform: scale(1.06);
}

.hint {
  margin: 0;
  font-size: 0.82rem;
  color: var(--muted);
}

@media (max-width: 720px) {
  .seq {
    margin-top: 0.45rem;
    padding: 0.6rem 0.55rem;
    gap: 0.45rem;
    border-radius: 12px;
  }

  .head {
    gap: 0.4rem;
  }

  .head strong {
    font-size: 0.95rem;
  }

  .actions {
    gap: 0.28rem;
  }

  .actions button {
    padding: 0.28rem 0.55rem;
    min-height: 1.85rem;
    font-size: 0.72rem;
  }

  .row {
    grid-template-columns: 2.2rem repeat(16, minmax(16px, 1fr));
    gap: 0.16rem;
    min-width: 380px;
  }

  .lab {
    font-size: 0.66rem;
  }

  .cell {
    border-radius: 4px;
  }

  .hint {
    display: none;
  }
}
</style>
