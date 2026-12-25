<script setup lang="ts">
const { attack, release } = useAudio()

const MQ = '(max-width: 720px)'

/** Playable holes — D major folk range (Sampler interpolates between sparse samples). */
const HOLES = [
  { note: 'D4', label: 'D' },
  { note: 'E4', label: 'E' },
  { note: 'F#4', label: 'F#' },
  { note: 'G4', label: 'G' },
  { note: 'A4', label: 'A' },
  { note: 'B4', label: 'B' },
  { note: 'C#5', label: 'C#' },
  { note: 'D5', label: 'D' },
  { note: 'E5', label: 'E' },
  { note: 'F#5', label: 'F#' },
  { note: 'G5', label: 'G' },
  { note: 'A5', label: 'A' },
  { note: 'B5', label: 'B' },
  { note: 'D6', label: 'D' },
] as const

const KEY_CHARS = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', 'q', 'w', 'e', 'r']

const held = reactive(new Set<string>())
const isH5 = ref(false)
const boardOpen = ref(false)
let mql: MediaQueryList | null = null

const { lockPage } = usePageScrollLock({ scrollableSelector: '.board-panel' })

const keyMap = computed(() => {
  const map: Record<string, string> = {}
  HOLES.forEach((h, i) => {
    if (KEY_CHARS[i]) map[KEY_CHARS[i]] = h.note
  })
  return map
})

function syncH5() {
  isH5.value = !!mql?.matches
  if (!isH5.value) boardOpen.value = false
}

function openBoard() {
  boardOpen.value = true
}

function closeBoard() {
  releaseAllHeld()
  boardOpen.value = false
}

function down(note: string, velocity = 0.82) {
  if (held.has(note)) return
  held.add(note)
  attack('suona', note, velocity)
}

function up(note: string) {
  if (!held.has(note)) return
  held.delete(note)
  release('suona', note)
}

function releaseAllHeld() {
  for (const n of [...held]) up(n)
}

function onPointerDown(note: string, e: PointerEvent) {
  const el = e.currentTarget as HTMLElement
  el.setPointerCapture(e.pointerId)
  const rect = el.getBoundingClientRect()
  const y = (e.clientY - rect.top) / Math.max(1, rect.height)
  down(note, Math.min(1, Math.max(0.45, 1 - y * 0.3)))
}

function onKeyDown(e: KeyboardEvent) {
  if (e.repeat) return
  if (boardOpen.value && e.key === 'Escape') {
    e.preventDefault()
    closeBoard()
    return
  }
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement)
    return
  const note = keyMap.value[e.key.toLowerCase()]
  if (!note) return
  e.preventDefault()
  down(note)
}

function onKeyUp(e: KeyboardEvent) {
  const note = keyMap.value[e.key.toLowerCase()]
  if (!note) return
  up(note)
}

watch(boardOpen, (v) => {
  lockPage(v)
  if (v) nextTick(() => (document.getElementById('suona-board-title') as HTMLElement | null)?.focus())
})

onMounted(() => {
  mql = window.matchMedia(MQ)
  syncH5()
  mql.addEventListener('change', syncH5)
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)
})

onBeforeUnmount(() => {
  mql?.removeEventListener('change', syncH5)
  window.removeEventListener('keydown', onKeyDown)
  window.removeEventListener('keyup', onKeyUp)
  releaseAllHeld()
  lockPage(false)
})
</script>

<template>
  <div class="wrap" :class="{ 'is-h5': isH5 }">
    <!-- H5：页内常用一排即弹；完整音域进弹层 -->
    <template v-if="isH5">
      <div class="tube mini" aria-hidden="true">
        <span class="bell" />
        <span class="body" />
        <span class="reed" />
      </div>
      <div class="holes quick" role="group" aria-label="常用指孔，按住吹奏">
        <button
          v-for="(h, i) in HOLES.slice(0, 8)"
          :key="'q-' + h.note + i"
          type="button"
          class="hole"
          :class="{ on: held.has(h.note) }"
          :aria-label="`${h.label} ${h.note}`"
          @pointerdown.prevent="onPointerDown(h.note, $event)"
          @pointerup="up(h.note)"
          @pointerleave="up(h.note)"
          @pointercancel="up(h.note)"
        >
          <em>{{ h.label }}</em>
        </button>
      </div>
      <button type="button" class="open-board" @click="openBoard">
        <span class="open-board__title">打开全部指孔</span>
        <span class="open-board__tip">更高音区 · 按住吹奏</span>
      </button>
    </template>

    <template v-else>
      <div class="tube" aria-hidden="true">
        <span class="bell" />
        <span class="body" />
        <span class="reed" />
      </div>
      <div class="holes" role="group" aria-label="唢呐指孔 · 按住吹奏">
        <button
          v-for="(h, i) in HOLES"
          :key="h.note + i"
          type="button"
          class="hole"
          :class="{ on: held.has(h.note) }"
          :aria-label="`${h.label} ${h.note}`"
          @pointerdown.prevent="onPointerDown(h.note, $event)"
          @pointerup="up(h.note)"
          @pointerleave="up(h.note)"
          @pointercancel="up(h.note)"
        >
          <em>{{ h.label }}</em>
          <span>{{ KEY_CHARS[i] }}</span>
        </button>
      </div>
      <p class="hint">按住出声如吹奏，松开即收。曲目下拉可听民乐味旋律示范。</p>
    </template>

    <Teleport to="body">
      <div
        v-if="boardOpen"
        class="board-root"
        role="dialog"
        aria-modal="true"
        aria-labelledby="suona-board-title"
      >
        <button type="button" class="board-backdrop" aria-label="关闭" @click="closeBoard" />
        <div class="board-panel">
          <header class="board-bar">
            <div class="board-bar__text">
              <h2 id="suona-board-title" tabindex="-1">指孔</h2>
              <p>按住吹奏 · 松开收气</p>
            </div>
            <button type="button" class="board-close" aria-label="关闭" @click="closeBoard">×</button>
          </header>

          <div class="sheet-holes" role="group" aria-label="唢呐指孔，按住吹奏">
            <button
              v-for="(h, i) in HOLES"
              :key="'sh-' + h.note + i"
              type="button"
              class="hole"
              :class="{ on: held.has(h.note) }"
              :aria-label="`${h.label} ${h.note}`"
              @pointerdown.prevent="onPointerDown(h.note, $event)"
              @pointerup="up(h.note)"
              @pointerleave="up(h.note)"
              @pointercancel="up(h.note)"
            >
              <em>{{ h.label }}</em>
            </button>
          </div>
          <p class="sheet-hint" aria-hidden="true">按住出声 · 可同时按相邻孔 · 松开收气</p>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.wrap {
  display: grid;
  gap: 1rem;
}

.wrap.is-h5 {
  gap: 0.55rem;
}

.tube.mini {
  height: 1.55rem;
  opacity: 0.92;
}

.holes.quick {
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.4rem;
}

.holes.quick .hole {
  min-height: 2.85rem;
  padding: 0.35rem 0.25rem;
}

.open-board {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.12rem;
  width: 100%;
  padding: 0.65rem 0.85rem;
  border-radius: 12px;
  border: 1px solid color-mix(in srgb, #b83a2a 42%, var(--line));
  background:
    linear-gradient(120deg, color-mix(in srgb, #b83a2a 18%, transparent), transparent 60%),
    var(--panel);
  text-align: left;
  box-shadow: 0 8px 22px color-mix(in srgb, #b83a2a 12%, transparent);
}

.open-board__title {
  font-size: 0.92rem;
  font-weight: 800;
  color: #b83a2a;
}

.open-board__tip {
  font-size: 0.72rem;
  color: var(--muted);
}

.tube {
  display: grid;
  grid-template-columns: 1.1fr 3.2fr 0.7fr;
  align-items: center;
  height: 2.4rem;
  border-radius: 999px;
  overflow: hidden;
  background: linear-gradient(90deg, #5c1c14, #a83224 35%, #c94a36 70%, #7a281c);
  box-shadow: var(--shadow);
}

.tube .bell {
  height: 100%;
  background: radial-gradient(ellipse at left, #e8c27a 0%, #b83a2a 45%, #5c1c14 100%);
}

.tube .body {
  height: 55%;
  border-radius: 999px;
  background: linear-gradient(180deg, #d4563e, #8e2a1c);
  box-shadow: inset 0 1px 0 rgba(255, 220, 180, 0.35);
}

.tube .reed {
  height: 42%;
  justify-self: end;
  width: 70%;
  border-radius: 999px;
  background: linear-gradient(90deg, #2a1a12, #6b4a2e);
}

.holes {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(4.2rem, 1fr));
  gap: 0.55rem;
}

.hole {
  display: grid;
  place-items: center;
  gap: 0.15rem;
  min-height: 3.4rem;
  padding: 0.45rem 0.35rem;
  border-radius: 999px;
  border: 1.5px solid color-mix(in srgb, #b83a2a 35%, var(--line));
  background:
    radial-gradient(circle at 40% 30%, rgba(255, 240, 220, 0.55), transparent 55%),
    linear-gradient(160deg, #fff8f2, #f3e4d6);
  font-weight: 700;
  color: var(--ink);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.5);
  touch-action: none;
}

.hole em {
  font-style: normal;
  font-size: 0.95rem;
}

.hole span {
  font-size: 0.68rem;
  font-weight: 600;
  color: var(--muted);
  text-transform: uppercase;
}

.hole.on {
  background: linear-gradient(160deg, #c94a36, #8e2a1c);
  border-color: transparent;
  color: #fff6ee;
  box-shadow:
    inset 0 0 0 1.5px rgba(255, 230, 200, 0.45),
    0 0 0 3px color-mix(in srgb, #b83a2a 28%, transparent);
  transform: scale(1.04);
}

.hole.on span {
  color: rgba(255, 240, 230, 0.75);
}

.hint {
  margin: 0;
  font-size: 0.82rem;
  color: var(--muted);
}

.board-root {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: grid;
  align-items: end;
}

.board-backdrop {
  position: absolute;
  inset: 0;
  border: 0;
  background: rgba(20, 12, 10, 0.45);
}

.board-panel {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  max-height: 96dvh;
  padding: 0.75rem 0.85rem calc(0.85rem + env(safe-area-inset-bottom));
  border-radius: 18px 18px 0 0;
  background: var(--panel-solid, #f7f3ee);
  border: 1px solid var(--line);
  box-shadow: 0 -12px 40px rgba(40, 16, 12, 0.22);
}

.board-bar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
}

.board-bar__text h2 {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 800;
  color: var(--ink);
}

.board-bar__text p {
  margin: 0.15rem 0 0;
  font-size: 0.76rem;
  color: var(--muted);
}

.board-close {
  width: 2.2rem;
  height: 2.2rem;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--panel);
  font-size: 1.25rem;
  line-height: 1;
  color: var(--ink-soft);
}

.sheet-holes {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.55rem;
  padding: 0.35rem 0.15rem 0.2rem;
}

.sheet-holes .hole {
  min-height: 3.6rem;
  aspect-ratio: 1;
  border-radius: 999px;
}

.sheet-hint {
  margin: 0;
  text-align: center;
  font-size: 0.7rem;
  color: var(--muted);
}

@media (max-width: 720px) {
  .hint {
    display: none;
  }
}
</style>
