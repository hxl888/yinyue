<script setup lang="ts">
const { playNote } = useAudio()

const OPEN = ['E1', 'A1', 'D2', 'G2'] as const
const LABELS = ['E', 'A', 'D', 'G']
/** H5 真贝斯朝向：横排 1→4 弦（细→粗），品位自上而下 */
const SHEET_STRINGS = [
  { index: 3, num: 1, label: 'G' },
  { index: 2, num: 2, label: 'D' },
  { index: 1, num: 3, label: 'A' },
  { index: 0, num: 4, label: 'E' },
] as const
const FRETS = 12
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const MQ = '(max-width: 720px)'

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
const isH5 = ref(false)
const fretOpen = ref(false)
const fretPos = ref<'low' | 'high'>('low')
let mql: MediaQueryList | null = null

const { lockPage } = usePageScrollLock({ scrollableSelector: '.fret-panel' })

const sheetFrets = computed(() => {
  const start = fretPos.value === 'low' ? 0 : 5
  return Array.from({ length: 8 }, (_, i) => start + i)
})

const sheetGuide = computed(() => '横滑一行拨弦 · 轻点弹单音')
const openFretTip = computed(() => '横滑拨弦 · 点单音')

let swipe: { fret: number; hit: Set<number>; row: HTMLElement } | null = null
const swipeFret = ref<number | null>(null)

const riffs = [
  {
    id: 'walking-e',
    name: '行走 E',
    tip: '点试听 · 再点停止 · 爵士行走低音',
    notes: ['E1', 'G1', 'A1', 'B1', 'A1', 'G1', 'E1', 'D1'],
  },
  {
    id: 'groove-am',
    name: 'Am 律动',
    tip: '点试听 · 再点停止 · 流行 Am 低音',
    notes: ['A1', 'A1', 'E1', 'G1', 'A1', 'C2', 'A1', 'E1'],
  },
  {
    id: 'root-5th',
    name: '根音五度',
    tip: '点试听 · 再点停止 · 摇滚根音–五度',
    notes: ['E1', 'B1', 'E1', 'B1', 'E1', 'D1', 'E1', 'B1'],
  },
]

const playingRiffId = ref<string | null>(null)
let riffToken = 0

function syncH5() {
  isH5.value = !!mql?.matches
  if (!isH5.value) fretOpen.value = false
}

function openFret() {
  fretPos.value = 'low'
  fretOpen.value = true
}

function closeFret() {
  stopRiff()
  fretOpen.value = false
}

function pluck(stringIndex: number, fret: number, velocity = 0.92, whenMs = 0, litFret = fret) {
  const note = transpose(OPEN[stringIndex], fret)
  const litKey = `${stringIndex}-${litFret}`
  window.setTimeout(() => {
    lit.value = litKey
    playNote('bass', note, '8n', velocity)
    window.setTimeout(() => {
      if (lit.value === litKey) lit.value = null
    }, 160)
  }, whenMs)
}

function ringSwipeString(stringIndex: number, rowFret: number) {
  if (!swipe || swipe.hit.has(stringIndex)) return
  swipe.hit.add(stringIndex)
  const vel = Math.min(1, 0.72 + swipe.hit.size * 0.06)
  pluck(stringIndex, rowFret, vel, 0, rowFret)
}

function hitSwipeAtX(clientX: number, fret: number) {
  if (!swipe || swipe.fret !== fret) return
  const dots = [...swipe.row.querySelectorAll<HTMLElement>('.dot')]
  if (!dots.length) return
  const tag = swipe.row.querySelector('.fret-tag') as HTMLElement | null
  const rowRect = swipe.row.getBoundingClientRect()
  const left = tag ? tag.getBoundingClientRect().right : rowRect.left
  const width = Math.max(1, rowRect.right - left)
  const col = Math.floor(((clientX - left) / width) * dots.length)
  if (col < 0 || col >= dots.length) return
  const idx = Number(dots[col].dataset.string)
  if (!Number.isFinite(idx)) return
  ringSwipeString(idx, fret)
}

function onRowSwipeDown(e: PointerEvent, fret: number) {
  const row = e.currentTarget as HTMLElement
  row.setPointerCapture(e.pointerId)
  swipe = { fret, hit: new Set(), row }
  swipeFret.value = fret
  hitSwipeAtX(e.clientX, fret)
}

function onRowSwipeMove(e: PointerEvent, fret: number) {
  if (!swipe || swipe.fret !== fret) return
  hitSwipeAtX(e.clientX, fret)
}

function onSwipeEnd() {
  swipe = null
  swipeFret.value = null
}

/** 再点同一短句 → 停止；换短句则改播 */
function tapRiff(riff: (typeof riffs)[number]) {
  if (playingRiffId.value === riff.id) {
    stopRiff()
    return
  }
  const token = ++riffToken
  playingRiffId.value = riff.id
  riff.notes.forEach((note, i) => {
    window.setTimeout(() => {
      if (token !== riffToken) return
      const vel = i % 2 === 0 ? 0.95 : 0.7
      playNote('bass', note, '8n', vel)
      if (i === riff.notes.length - 1) {
        window.setTimeout(() => {
          if (token === riffToken) playingRiffId.value = null
        }, 280)
      }
    }, i * 220)
  })
}

function stopRiff() {
  riffToken++
  playingRiffId.value = null
}

function onKey(e: KeyboardEvent) {
  if (!fretOpen.value) return
  if (e.key === 'Escape') {
    e.preventDefault()
    closeFret()
  }
}

watch(fretOpen, (v) => {
  lockPage(v)
  if (v) nextTick(() => (document.getElementById('bass-fret-title') as HTMLElement | null)?.focus())
})

onMounted(() => {
  mql = window.matchMedia(MQ)
  syncH5()
  mql.addEventListener('change', syncH5)
  window.addEventListener('keydown', onKey)
})

onBeforeUnmount(() => {
  stopRiff()
  mql?.removeEventListener('change', syncH5)
  window.removeEventListener('keydown', onKey)
  lockPage(false)
})
</script>

<template>
  <div class="board" :class="{ 'is-h5': isH5 }">
    <!-- H5：页内空弦即弹；短句仍只在弹层，勿里外都加 -->
    <template v-if="isH5">
      <div class="open-strings" role="group" aria-label="空弦，点一下出声">
        <span class="label">空弦试音</span>
        <button
          v-for="(note, i) in OPEN"
          :key="'os-' + note"
          type="button"
          class="open-str"
          :class="{ on: lit === `${i}-0` }"
          :aria-label="`${LABELS[i]} 空弦`"
          @pointerdown.prevent="pluck(i, 0)"
        >
          {{ LABELS[i] }}
        </button>
      </div>
      <button type="button" class="open-fret" @click="openFret">
        <span class="open-fret__title">打开指板</span>
        <span class="open-fret__tip">{{ openFretTip }} · 短句练习</span>
      </button>
    </template>

    <!-- 桌面：无指板弹层，短句留在页内 -->
    <div v-if="!isH5" class="riffs" role="group" aria-label="练习短句，再点可停止">
      <span class="label">练习短句（再点可停止）</span>
      <button
        v-for="r in riffs"
        :key="r.id"
        type="button"
        :title="playingRiffId === r.id ? '再点停止' : r.tip"
        :aria-pressed="playingRiffId === r.id"
        :class="{ on: playingRiffId === r.id }"
        @click="tapRiff(r)"
      >
        {{ playingRiffId === r.id ? '停止' : r.name }}
      </button>
    </div>

    <div v-if="!isH5" class="neck-wrap">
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
    <p v-if="!isH5" class="hint">
      四弦 E–A–D–G。先锁根音与五度，再练 Walking；配合节拍器 80–110 BPM 最容易稳住时值。
    </p>

    <Teleport to="body">
      <div
        v-if="fretOpen"
        class="fret-root"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bass-fret-title"
      >
        <button type="button" class="fret-backdrop" aria-label="关闭" @click="closeFret" />
        <div class="fret-panel">
          <header class="fret-bar">
            <div class="fret-bar__text">
              <h2 id="bass-fret-title" tabindex="-1">指板</h2>
              <p>{{ sheetGuide }}</p>
            </div>
            <div class="fret-bar__actions">
              <div class="fret-range" role="tablist" aria-label="把位">
                <button
                  type="button"
                  role="tab"
                  :aria-selected="fretPos === 'low'"
                  :class="{ on: fretPos === 'low' }"
                  @click="fretPos = 'low'"
                >
                  0–7
                </button>
                <button
                  type="button"
                  role="tab"
                  :aria-selected="fretPos === 'high'"
                  :class="{ on: fretPos === 'high' }"
                  @click="fretPos = 'high'"
                >
                  5–12
                </button>
              </div>
              <button id="bass-fret-close" type="button" class="fret-close" aria-label="关闭" @click="closeFret">
                ×
              </button>
            </div>
          </header>

          <div class="fret-riffs" role="group" aria-label="练习短句，再点可停止">
            <span class="fret-riffs__label">点短句 · 再点停止</span>
            <button
              v-for="r in riffs"
              :key="'sheet-' + r.id"
              type="button"
              :title="playingRiffId === r.id ? '再点停止' : r.tip"
              :aria-pressed="playingRiffId === r.id"
              :class="{ on: playingRiffId === r.id }"
              @click="tapRiff(r)"
            >
              {{ playingRiffId === r.id ? '停止' : r.name }}
            </button>
          </div>

          <div class="neck-wrap sheet real">
            <div class="string-head" aria-hidden="true">
              <span class="fret-gutter" />
              <span v-for="s in SHEET_STRINGS" :key="s.num" class="string-head__item">
                <em>{{ s.num }}</em>{{ s.label }}
              </span>
            </div>
            <div class="neck fit real" role="group" aria-label="贝斯指板，横滑拨弦">
              <div class="string-wires" aria-hidden="true">
                <i
                  v-for="(s, wi) in SHEET_STRINGS"
                  :key="'bw-' + s.num"
                  class="wire"
                  :style="{ '--thick': `${1.7 + wi * 0.45}px` }"
                />
              </div>
              <div
                v-for="fret in sheetFrets"
                :key="'sf-' + fret"
                class="fret-row"
                :class="{ open: fret === 0, swiping: swipeFret === fret }"
                @pointerdown.prevent="onRowSwipeDown($event, fret)"
                @pointermove="onRowSwipeMove($event, fret)"
                @pointerup="onSwipeEnd"
                @pointercancel="onSwipeEnd"
              >
                <span class="fret-tag">{{ fret === 0 ? '空弦' : fret }}</span>
                <button
                  v-for="s in SHEET_STRINGS"
                  :key="'sd-' + s.index + '-' + fret"
                  type="button"
                  class="dot"
                  :data-string="s.index"
                  tabindex="-1"
                  :class="{ on: lit === s.index + '-' + fret }"
                  :aria-label="s.num + '弦 ' + s.label + ' ' + fret + ' 品'"
                />
              </div>
            </div>
            <p class="strum-lane-hint" aria-hidden="true">← 在任意一行横滑即可拨弦 →</p>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.board {
  display: grid;
  gap: 1rem;
}

.board.is-h5 {
  gap: 0.55rem;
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

.riffs button.on {
  background: var(--wood);
  border-color: transparent;
  color: #fff8f0;
}

.open-strings {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem;
}

.open-strings .label {
  width: 100%;
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--muted);
}

.open-str {
  min-width: 2.6rem;
  min-height: 2.45rem;
  padding: 0.35rem 0.7rem;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, var(--wood) 35%, var(--line));
  background: var(--panel);
  font-weight: 800;
  font-size: 0.92rem;
  color: var(--ink);
}

.open-str.on {
  background: linear-gradient(160deg, #c4a574, var(--wood));
  border-color: transparent;
  color: #fff8f0;
}

.open-fret {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.12rem;
  width: 100%;
  padding: 0.65rem 0.85rem;
  border-radius: 12px;
  border: 1px solid color-mix(in srgb, var(--wood) 40%, var(--line));
  background:
    linear-gradient(120deg, color-mix(in srgb, var(--wood) 22%, transparent), transparent 60%),
    var(--panel);
  text-align: left;
  box-shadow: 0 8px 22px color-mix(in srgb, var(--wood) 12%, transparent);
}

.open-fret__title {
  font-size: 0.92rem;
  font-weight: 800;
  color: var(--wood);
}

.open-fret__tip {
  font-size: 0.72rem;
  color: var(--muted);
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
  color: var(--wood);
  align-items: center;
  justify-items: center;
}

.neck {
  display: grid;
  grid-template-columns: repeat(13, var(--bass-col));
  gap: 0;
  padding: 1.2rem 0.8rem 1.5rem;
  border-radius: var(--radius);
  background: linear-gradient(90deg, #6e4228, #a06a3d 18%, #c48952 50%, #8b5e3c 82%, #5c3a24);
  box-shadow: var(--shadow);
  overflow-x: auto;
  overflow-y: hidden;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior-x: contain;
  scrollbar-width: thin;
  min-width: 0;
}

.fret-col {
  position: relative;
  display: grid;
  grid-template-rows: repeat(4, 1fr);
  gap: 0.55rem;
  padding: 0.2rem 0.2rem;
  border-right: 2px solid rgba(240, 220, 180, 0.55);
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
  background: var(--accent);
  box-shadow: 0 0 0 3px rgba(232, 93, 59, 0.35);
}

.marker {
  position: absolute;
  bottom: -1.05rem;
  left: 50%;
  transform: translateX(-50%);
  font-size: 0.68rem;
  color: rgba(255, 245, 230, 0.75);
}

.hint {
  margin: 0;
  color: var(--muted);
  font-size: 0.88rem;
  line-height: 1.55;
}

/* —— H5 指板弹层（对齐吉他） —— */
.fret-root {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: grid;
  place-items: end center;
}

.fret-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(18, 14, 10, 0.58);
}

.fret-panel {
  position: relative;
  z-index: 1;
  width: min(100%, 40rem);
  height: min(96dvh, 860px);
  max-height: min(96dvh, 860px);
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  padding: 0.6rem 0.65rem calc(0.55rem + env(safe-area-inset-bottom));
  border-radius: 18px 18px 0 0;
  background: var(--panel-solid);
  border: 1px solid var(--line);
  border-bottom: none;
  box-shadow: 0 -12px 40px rgba(20, 12, 8, 0.28);
  overscroll-behavior: contain;
  animation: fret-up 0.26s ease both;
}

@keyframes fret-up {
  from {
    transform: translateY(10%);
    opacity: 0.7;
  }
  to {
    transform: none;
    opacity: 1;
  }
}

.fret-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.fret-bar__text h2 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.05rem;
}

.fret-bar__text p {
  margin: 0.08rem 0 0;
  font-size: 0.7rem;
  color: var(--muted);
  line-height: 1.3;
}

.fret-bar__actions {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  flex-shrink: 0;
}

.fret-close {
  flex-shrink: 0;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 999px;
  background: var(--panel);
  border: 1px solid var(--line);
  color: var(--ink-soft);
  font-size: 1.35rem;
  line-height: 1;
}

.fret-range {
  display: inline-grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.25rem;
  min-width: 7.5rem;
}

.fret-range button {
  min-height: 1.75rem;
  padding: 0 0.55rem;
  border-radius: 10px;
  border: 1px solid var(--line);
  background: var(--panel);
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--ink-soft);
}

.fret-range button.on {
  background: color-mix(in srgb, var(--wood) 18%, var(--panel-solid));
  border-color: color-mix(in srgb, var(--wood) 40%, var(--line));
  color: var(--ink);
}

.fret-riffs {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: 0.35rem;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  flex-shrink: 0;
}

.fret-riffs::-webkit-scrollbar {
  display: none;
}

.fret-riffs__label {
  flex-shrink: 0;
  font-size: 0.68rem;
  font-weight: 700;
  color: var(--muted);
  white-space: nowrap;
}

.fret-riffs button {
  flex: 0 0 auto;
  min-height: 1.9rem;
  padding: 0.22rem 0.7rem;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--panel);
  font-size: 0.76rem;
  font-weight: 700;
  touch-action: manipulation;
}

.fret-riffs button.on {
  background: var(--wood);
  border-color: transparent;
  color: #fff8f0;
}

.neck-wrap.sheet.real {
  flex: 1 1 auto;
  min-height: 12rem;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  grid-template-columns: unset;
  overflow: hidden;
}

.string-head {
  display: grid;
  grid-template-columns: 1.55rem repeat(4, minmax(0, 1fr));
  gap: 0;
  align-items: end;
  flex-shrink: 0;
  padding: 0 0.4rem;
  box-sizing: border-box;
  font-size: 0.68rem;
  font-weight: 700;
  color: var(--wood);
}

.string-head__item {
  display: grid;
  justify-items: center;
  line-height: 1.1;
  gap: 0.05rem;
}

.string-head__item em {
  font-style: normal;
  font-size: 0.62rem;
  color: var(--muted);
}

.fret-gutter {
  width: 100%;
}

.neck.fit.real {
  position: relative;
  width: 100%;
  flex: 1 1 auto;
  height: auto;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 0;
  padding: 0.4rem 0.4rem 0.5rem;
  box-sizing: border-box;
  border-radius: 12px;
  box-shadow:
    inset 0 1px 0 rgba(255, 246, 228, 0.4),
    inset 0 -10px 18px rgba(50, 26, 10, 0.12),
    0 10px 22px rgba(55, 30, 12, 0.16);
  background:
    repeating-linear-gradient(
      96deg,
      transparent 0 10px,
      rgba(45, 24, 10, 0.05) 10px 11px,
      transparent 11px 21px,
      rgba(255, 236, 205, 0.045) 21px 22px
    ),
    linear-gradient(90deg, rgba(50, 26, 12, 0.16), transparent 11%, transparent 89%, rgba(50, 26, 12, 0.16)),
    linear-gradient(180deg, #7d4c2c 0%, #a86e42 30%, #c28a52 58%, #8e5634 100%);
  grid-template-columns: unset;
}

.string-wires {
  position: absolute;
  z-index: 0;
  inset: 0.35rem 0.4rem 0.45rem calc(1.55rem + 0.4rem);
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  pointer-events: none;
}

.string-wires .wire {
  display: block;
  width: var(--thick, 2.1px);
  height: 100%;
  justify-self: center;
  border-radius: 999px;
  background: linear-gradient(
    90deg,
    #4a433c 0%,
    #b8b0a4 26%,
    #f4efe6 48%,
    #aea698 70%,
    #3f3832 100%
  );
  box-shadow:
    0 0 0.5px rgba(20, 12, 6, 0.45),
    0.6px 0 1px rgba(255, 250, 240, 0.35);
  opacity: 1;
}

.fret-row {
  position: relative;
  z-index: 1;
  flex: 1 1 0;
  min-height: 1.65rem;
  display: grid;
  grid-template-columns: 1.55rem repeat(4, minmax(0, 1fr));
  place-items: center;
  border-bottom: 1px solid rgba(255, 245, 225, 0.2);
  box-shadow: 0 1px 0 rgba(40, 22, 10, 0.06);
  touch-action: none;
  cursor: grab;
}

.fret-row:last-child {
  border-bottom: none;
  box-shadow: none;
}

.fret-row.open {
  background: linear-gradient(180deg, rgba(255, 248, 232, 0.34), transparent 88%);
  border-bottom: 3.5px solid rgba(248, 240, 220, 0.95);
  box-shadow: 0 2px 0 rgba(70, 40, 18, 0.18);
}

.fret-row.swiping {
  background: rgba(255, 236, 210, 0.22);
}

.fret-tag {
  font-size: 0.62rem;
  font-weight: 700;
  color: rgba(255, 248, 236, 0.9);
  text-shadow: 0 1px 1px rgba(40, 20, 8, 0.35);
}

.neck.fit.real .dot {
  width: 0.72rem;
  height: 0.72rem;
  min-height: 0.72rem;
  max-width: 0.72rem;
  max-height: 0.72rem;
  aspect-ratio: 1;
  justify-self: center;
  align-self: center;
  border-radius: 999px;
  background: transparent;
  box-shadow: none;
  touch-action: none;
  pointer-events: none;
}

.neck.fit.real .dot.on {
  width: 0.9rem;
  height: 0.9rem;
  max-width: 0.9rem;
  max-height: 0.9rem;
  background: #fff6e8;
  box-shadow:
    0 0 0 1.5px rgba(255, 236, 200, 0.7),
    0 0 8px rgba(255, 240, 210, 0.55);
  transform: scale(1.05);
}

.strum-lane-hint {
  margin: 0.1rem 0 0;
  flex-shrink: 0;
  text-align: center;
  font-size: 0.68rem;
  color: var(--muted);
}

@media (max-width: 720px) {
  .riffs button {
    padding: 0.32rem 0.65rem;
    font-size: 0.78rem;
  }

  .hint {
    display: none;
  }
}
</style>
