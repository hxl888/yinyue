<script setup lang="ts">
const { attack, release } = useAudio()

const OPEN_STRINGS = ['G3', 'D4', 'A4', 'E5'] as const

const SCALES = {
  gMajor: {
    label: 'G 大调',
    notes: ['G3', 'A3', 'B3', 'C4', 'D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F#5', 'G5', 'A5'],
  },
  dMajor: {
    label: 'D 大调',
    notes: ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C#5', 'D5', 'E5', 'F#5', 'G5', 'A5'],
  },
  aMinor: {
    label: 'A 小调',
    notes: ['A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5', 'A5'],
  },
  chromatic: {
    label: '半音',
    notes: [
      'G3', 'G#3', 'A3', 'A#3', 'B3', 'C4', 'C#4', 'D4', 'D#4', 'E4', 'F4', 'F#4',
      'G4', 'G#4', 'A4', 'A#4', 'B4', 'C5', 'C#5', 'D5', 'D#5', 'E5', 'F5', 'F#5', 'G5', 'A5',
    ],
  },
} as const

type ScaleId = keyof typeof SCALES

const scaleId = ref<ScaleId>('gMajor')
const notes = computed(() => SCALES[scaleId.value].notes)
const held = reactive(new Set<string>())

const KEY_CHARS = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', 'q', 'w', 'e', 'r', 't', 'y']

const keyMap = computed(() => {
  const map: Record<string, string> = {}
  notes.value.forEach((n, i) => {
    if (KEY_CHARS[i]) map[KEY_CHARS[i]] = n
  })
  return map
})

function down(note: string, velocity = 0.78) {
  if (held.has(note)) return
  held.add(note)
  attack('violin', note, velocity)
}

function up(note: string) {
  if (!held.has(note)) return
  held.delete(note)
  release('violin', note)
}

function onKeyDown(e: KeyboardEvent) {
  if (e.repeat) return
  const note = keyMap.value[e.key.toLowerCase()]
  if (!note) return
  e.preventDefault()
  down(note, e.shiftKey ? 0.95 : 0.78)
}

function onKeyUp(e: KeyboardEvent) {
  const note = keyMap.value[e.key.toLowerCase()]
  if (!note) return
  up(note)
}

function onPointerDown(note: string, e: PointerEvent) {
  const el = e.currentTarget as HTMLElement
  const rect = el.getBoundingClientRect()
  const y = (e.clientY - rect.top) / rect.height
  down(note, Math.min(1, Math.max(0.4, 1 - y * 0.4)))
}


onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown)
  window.removeEventListener('keyup', onKeyUp)
  for (const n of [...held]) up(n)
})
</script>

<template>
  <div class="wrap">
    <div class="scales" role="tablist" aria-label="调式">
      <button
        v-for="(s, id) in SCALES"
        :key="id"
        type="button"
        role="tab"
        :aria-selected="scaleId === id"
        :class="{ on: scaleId === id }"
        @click="scaleId = id as ScaleId"
      >
        {{ s.label }}
      </button>
    </div>

    <div class="strings" aria-hidden="true">
      <span v-for="s in OPEN_STRINGS" :key="s">
        <em>{{ s.replace(/\d/g, '') }}</em>
      </span>
    </div>

    <div class="keys" role="group" :aria-label="`小提琴 · ${SCALES[scaleId].label}`">
      <button
        v-for="note in notes"
        :key="note"
        type="button"
        class="key"
        :class="{ on: held.has(note), open: OPEN_STRINGS.includes(note as (typeof OPEN_STRINGS)[number]) }"
        @pointerdown.prevent="onPointerDown(note, $event)"
        @pointerup="up(note)"
        @pointerleave="up(note)"
        @pointercancel="up(note)"
      >
        {{ note }}
      </button>
    </div>
    <p class="hint">
      空弦 G–D–A–E 已高亮。按住延音如运弓，松开即收。小提琴从 G 大调开练最顺；Shift 加重音。
    </p>
  </div>
</template>

<style scoped>
.wrap {
  display: grid;
  gap: 1rem;
}

.scales {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.scales button {
  padding: 0.45rem 0.85rem;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--panel);
  font-size: 0.85rem;
  font-weight: 600;
}

.scales button.on {
  background: #6b3a5a;
  border-color: transparent;
  color: #f8eef4;
}

.strings {
  display: grid;
  gap: 0.85rem;
  padding: 1rem 1.2rem;
  border-radius: var(--radius);
  background: linear-gradient(120deg, #4a2a3c, #6b3a5a 45%, #3d2434);
  box-shadow: var(--shadow);
}

.strings span {
  position: relative;
  height: 3px;
  border-radius: 999px;
  background: linear-gradient(90deg, rgba(255, 230, 200, 0.25), rgba(255, 240, 220, 0.85), rgba(255, 230, 200, 0.25));
  animation: shimmer 3.5s linear infinite;
  background-size: 200% 100%;
}

.strings em {
  position: absolute;
  left: 0;
  top: -0.85rem;
  font-style: normal;
  font-size: 0.7rem;
  color: rgba(255, 240, 220, 0.75);
  letter-spacing: 0.08em;
}

.keys {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(64px, 1fr));
  gap: 0.55rem;
}

.key {
  padding: 0.95rem 0.4rem;
  border-radius: 14px;
  background: var(--panel);
  border: 1px solid var(--line);
  font-weight: 600;
  transition: transform 0.12s ease, background 0.12s ease, color 0.12s ease;
}

.key.open {
  box-shadow: inset 0 0 0 2px rgba(107, 58, 90, 0.35);
}

.key.on {
  background: #6b3a5a;
  color: #f8eef4;
  transform: translateY(1px);
}

.hint {
  margin: 0;
  color: var(--muted);
  font-size: 0.88rem;
  line-height: 1.55;
}

@media (max-width: 720px) {
  .wrap {
    gap: 0.45rem;
  }

  .scales button {
    padding: 0.26rem 0.55rem;
    font-size: 0.72rem;
  }

  .strings {
    gap: 0.4rem;
    padding: 0.5rem 0.65rem 0.6rem;
    border-radius: 10px;
  }

  .strings em {
    top: -0.55rem;
    font-size: 0.55rem;
  }

  .keys {
    grid-template-columns: repeat(auto-fill, minmax(44px, 1fr));
    gap: 0.28rem;
  }

  .key {
    padding: 0.45rem 0.2rem;
    border-radius: 8px;
    font-size: 0.76rem;
  }

  .hint {
    display: none;
  }
}
</style>
