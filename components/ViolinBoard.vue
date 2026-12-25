<script setup lang="ts">
const { attack, release } = useAudio()

const OPEN = ['G3', 'D4', 'A4', 'E5'] as const
/** H5 指位：横排 G→E（低→高），把位自上而下，空弦在上 */
const SHEET_STRINGS = [
  { index: 0, num: 4, label: 'G' },
  { index: 1, num: 3, label: 'D' },
  { index: 2, num: 2, label: 'A' },
  { index: 3, num: 1, label: 'E' },
] as const
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const MQ = '(max-width: 720px)'

/** 桌面音键：空弦起全半音（页内不做调式筛选） */
const DESKTOP_NOTES = [
  'G3', 'G#3', 'A3', 'A#3', 'B3', 'C4', 'C#4', 'D4', 'D#4', 'E4', 'F4', 'F#4',
  'G4', 'G#4', 'A4', 'A#4', 'B4', 'C5', 'C#5', 'D5', 'D#5', 'E5', 'F5', 'F#5', 'G5', 'A5',
] as const

/** 指板弹层内保留调式筛选（页内不展示） */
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

function parseNote(note: string) {
  const m = note.match(/^([A-G]#?)(-?\d+)$/)!
  return { name: m[1], octave: Number(m[2]) }
}

function transpose(note: string, semitones: number) {
  const { name, octave } = parseNote(note)
  const absolute = octave * 12 + NOTE_NAMES.indexOf(name) + semitones
  return `${NOTE_NAMES[((absolute % 12) + 12) % 12]}${Math.floor(absolute / 12)}`
}

/** null = 未选调式，指位不高亮；再点已选可取消 */
const scaleId = ref<ScaleId | null>('gMajor')
const scaleNotes = computed(() =>
  scaleId.value ? new Set(SCALES[scaleId.value].notes) : null,
)
const held = reactive(new Set<string>())
const heldCell = ref<string | null>(null)
const isH5 = ref(false)
const fretOpen = ref(false)
const fretPos = ref<'low' | 'high'>('low')
let mql: MediaQueryList | null = null

const { lockPage } = usePageScrollLock({ scrollableSelector: '.fret-panel' })

const sheetFrets = computed(() => {
  const start = fretPos.value === 'low' ? 0 : 5
  return Array.from({ length: 8 }, (_, i) => start + i)
})

const sheetGuide = computed(() =>
  scaleId.value
    ? `按住运弓 · ${SCALES[scaleId.value].label}高亮 · 再点可取消`
    : '按住运弓 · 未选调式（指位未高亮）· 点调式筛选',
)
const openFretTip = '按住如运弓 · 滑动换把'

const KEY_CHARS = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', 'q', 'w', 'e', 'r', 't', 'y']
const keyMap = computed(() => {
  const map: Record<string, string> = {}
  DESKTOP_NOTES.forEach((n, i) => {
    if (KEY_CHARS[i]) map[KEY_CHARS[i]] = n
  })
  return map
})

function tapScale(id: ScaleId) {
  scaleId.value = scaleId.value === id ? null : id
}

function cellNote(stringIndex: number, pos: number) {
  return transpose(OPEN[stringIndex], pos)
}

function inScale(stringIndex: number, pos: number) {
  if (!scaleId.value) return false
  if (scaleId.value === 'chromatic') return true
  return !!scaleNotes.value?.has(cellNote(stringIndex, pos))
}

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

function releaseAll() {
  for (const n of [...held]) up(n)
  heldCell.value = null
}

function pressCell(stringIndex: number, pos: number, velocity = 0.78) {
  const note = cellNote(stringIndex, pos)
  const key = `${stringIndex}-${pos}`
  if (heldCell.value && heldCell.value !== key) {
    const [si, p] = heldCell.value.split('-').map(Number)
    up(cellNote(si, p))
  }
  heldCell.value = key
  down(note, velocity)
}

function releaseCell() {
  if (!heldCell.value) return
  const [si, p] = heldCell.value.split('-').map(Number)
  up(cellNote(si, p))
  heldCell.value = null
}

/** 同弦滑动换把：按整列命中（弦附近整格可按，勿只点小圆） */
let glide: { stringIndex: number; row: HTMLElement } | null = null

function stringIndexAtX(row: HTMLElement, clientX: number): number | null {
  const dots = [...row.querySelectorAll<HTMLElement>('.dot')]
  if (!dots.length) return null
  const tag = row.querySelector('.fret-tag') as HTMLElement | null
  const rowRect = row.getBoundingClientRect()
  const left = tag ? tag.getBoundingClientRect().right : rowRect.left
  const width = Math.max(1, rowRect.right - left)
  const col = Math.floor(((clientX - left) / width) * dots.length)
  if (col < 0 || col >= dots.length) return null
  const idx = Number(dots[col].dataset.string)
  return Number.isFinite(idx) ? idx : null
}

function onRowDown(e: PointerEvent, pos: number) {
  const row = e.currentTarget as HTMLElement
  const idx = stringIndexAtX(row, e.clientX)
  if (idx == null) return
  row.setPointerCapture(e.pointerId)
  glide = { stringIndex: idx, row }
  const rowRect = row.getBoundingClientRect()
  const y = (e.clientY - rowRect.top) / Math.max(1, rowRect.height)
  pressCell(idx, pos, Math.min(1, Math.max(0.45, 1 - y * 0.35)))
}

function onRowMove(e: PointerEvent, pos: number) {
  if (!glide) return
  const idx = stringIndexAtX(glide.row, e.clientX)
  if (idx == null || idx === glide.stringIndex) return
  glide.stringIndex = idx
  pressCell(idx, pos, 0.78)
}

function onRowUp() {
  glide = null
  releaseCell()
}

function syncH5() {
  isH5.value = !!mql?.matches
  if (!isH5.value) fretOpen.value = false
}

function openFret() {
  fretPos.value = 'low'
  fretOpen.value = true
}

function closeFret() {
  releaseAll()
  fretOpen.value = false
}

function onKeyDown(e: KeyboardEvent) {
  if (fretOpen.value && e.key === 'Escape') {
    e.preventDefault()
    closeFret()
    return
  }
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

function onDesktopPointerDown(note: string, e: PointerEvent) {
  const el = e.currentTarget as HTMLElement
  const rect = el.getBoundingClientRect()
  const y = (e.clientY - rect.top) / rect.height
  down(note, Math.min(1, Math.max(0.4, 1 - y * 0.4)))
}

watch(fretOpen, (v) => {
  lockPage(v)
  if (v) nextTick(() => (document.getElementById('violin-fret-title') as HTMLElement | null)?.focus())
  else releaseAll()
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
  releaseAll()
  lockPage(false)
})
</script>

<template>
  <div class="wrap" :class="{ 'is-h5': isH5 }">
    <!-- H5：页内空弦即弹；调式筛选仍只在弹层 -->
    <template v-if="isH5">
      <div class="open-strings" role="group" aria-label="空弦，按住运弓">
        <span class="label">空弦试音</span>
        <button
          v-for="note in OPEN"
          :key="'os-' + note"
          type="button"
          class="open-str"
          :class="{ on: held.has(note) }"
          :aria-label="`${note.replace(/\d/g, '')} 空弦`"
          @pointerdown.prevent="onDesktopPointerDown(note, $event)"
          @pointerup="up(note)"
          @pointerleave="up(note)"
          @pointercancel="up(note)"
        >
          {{ note.replace(/\d/g, '') }}
        </button>
      </div>
      <button type="button" class="open-fret" @click="openFret">
        <span class="open-fret__title">打开指板</span>
        <span class="open-fret__tip">{{ openFretTip }} · 调式筛选</span>
      </button>
    </template>

    <!-- 桌面：半音音键网格 -->
    <template v-if="!isH5">
      <div class="strings" aria-hidden="true">
        <span v-for="s in OPEN" :key="s">
          <em>{{ s.replace(/\d/g, '') }}</em>
        </span>
      </div>
      <div class="keys" role="group" aria-label="小提琴 · 半音音位">
        <button
          v-for="note in DESKTOP_NOTES"
          :key="note"
          type="button"
          class="key"
          :class="{ on: held.has(note), open: OPEN.includes(note as (typeof OPEN)[number]) }"
          @pointerdown.prevent="onDesktopPointerDown(note, $event)"
          @pointerup="up(note)"
          @pointerleave="up(note)"
          @pointercancel="up(note)"
        >
          {{ note }}
        </button>
      </div>
      <p class="hint">
        空弦 G–D–A–E 已高亮。按住延音如运弓，松开即收。手机请点「打开指板」用指位板。
      </p>
    </template>

    <Teleport to="body">
      <div
        v-if="fretOpen"
        class="fret-root"
        role="dialog"
        aria-modal="true"
        aria-labelledby="violin-fret-title"
      >
        <button type="button" class="fret-backdrop" aria-label="关闭" @click="closeFret" />
        <div class="fret-panel">
          <header class="fret-bar">
            <div class="fret-bar__text">
              <h2 id="violin-fret-title" tabindex="-1">指板</h2>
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
              <button type="button" class="fret-close" aria-label="关闭" @click="closeFret">×</button>
            </div>
          </header>

          <div class="fret-scales" role="group" aria-label="调式，再点可取消">
            <button
              v-for="(s, id) in SCALES"
              :key="'sheet-' + id"
              type="button"
              :aria-pressed="scaleId === id"
              :class="{ on: scaleId === id }"
              :title="scaleId === id ? '再点取消' : s.label"
              @click="tapScale(id as ScaleId)"
            >
              {{ s.label }}
            </button>
          </div>

          <div class="neck-wrap sheet real">
            <div class="string-head" aria-hidden="true">
              <span class="fret-gutter" />
              <span v-for="s in SHEET_STRINGS" :key="s.num" class="string-head__item">
                <em>{{ s.num }}</em>{{ s.label }}
              </span>
            </div>
            <div class="neck fit real" role="group" aria-label="小提琴指位，按住运弓">
              <div class="string-wires" aria-hidden="true">
                <i
                  v-for="(s, wi) in SHEET_STRINGS"
                  :key="'vw-' + s.num"
                  class="wire"
                  :style="{ '--thick': `${1.5 + wi * 0.28}px` }"
                />
              </div>
              <div
                v-for="pos in sheetFrets"
                :key="'vp-' + pos"
                class="fret-row"
                :class="{ open: pos === 0 }"
                @pointerdown.prevent="onRowDown($event, pos)"
                @pointermove="onRowMove($event, pos)"
                @pointerup="onRowUp"
                @pointercancel="onRowUp"
              >
                <span class="fret-tag">{{ pos === 0 ? '空弦' : pos }}</span>
                <button
                  v-for="s in SHEET_STRINGS"
                  :key="'vd-' + s.index + '-' + pos"
                  type="button"
                  class="dot"
                  :data-string="s.index"
                  tabindex="-1"
                  :class="{
                    on: heldCell === s.index + '-' + pos,
                    scale: inScale(s.index, pos),
                    dim: !inScale(s.index, pos),
                  }"
                  :aria-label="s.label + '弦 ' + (pos === 0 ? '空弦' : pos + ' 把')"
                />
              </div>
            </div>
            <p class="strum-lane-hint" aria-hidden="true">按住出声 · 同弦/换弦滑动换音 · 松开收弓</p>
          </div>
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
  touch-action: none;
}

.open-str.on {
  background: linear-gradient(160deg, #e8c27a, var(--wood));
  border-color: transparent;
  color: #1a120c;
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

.strings {
  display: grid;
  gap: 0.85rem;
  padding: 1rem 1.2rem;
  border-radius: var(--radius);
  background: linear-gradient(90deg, #6e4228, #a06a3d 18%, #c48952 50%, #8b5e3c 82%, #5c3a24);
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
  box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--wood) 45%, transparent);
}

.key.on {
  background: var(--wood);
  color: #fff8f0;
  transform: translateY(1px);
}

.hint {
  margin: 0;
  color: var(--muted);
  font-size: 0.88rem;
  line-height: 1.55;
}

/* —— H5 指位弹层 —— */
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

.fret-scales {
  display: flex;
  flex-wrap: nowrap;
  gap: 0.35rem;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  flex-shrink: 0;
}

.fret-scales::-webkit-scrollbar {
  display: none;
}

.fret-scales button {
  flex: 0 0 auto;
  min-height: 1.9rem;
  padding: 0.22rem 0.62rem;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--panel);
  font-size: 0.76rem;
  font-weight: 700;
}

.fret-scales button.on {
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
  width: var(--thick, 1.7px);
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
  place-items: stretch;
  border-bottom: 1px solid rgba(255, 245, 225, 0.2);
  box-shadow: 0 1px 0 rgba(40, 22, 10, 0.06);
  touch-action: none;
  cursor: pointer;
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

.fret-tag {
  align-self: center;
  justify-self: center;
  font-size: 0.62rem;
  font-weight: 700;
  color: rgba(255, 248, 236, 0.9);
  text-shadow: 0 1px 1px rgba(40, 20, 8, 0.35);
  pointer-events: none;
}

/* 整格可按；视觉点用 ::after，勿把命中缩成小圆 */
.neck.fit.real .dot {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 0;
  max-width: none;
  max-height: none;
  border: 0;
  padding: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
  touch-action: none;
  pointer-events: none;
}

.neck.fit.real .dot.dim {
  background: transparent;
  opacity: 1;
  box-shadow: none;
}

.neck.fit.real .dot.scale:not(.dim)::after,
.neck.fit.real .dot.on::after {
  content: '';
  position: absolute;
  left: 50%;
  top: 50%;
  width: 0.55rem;
  height: 0.55rem;
  border-radius: 999px;
  transform: translate(-50%, -50%);
  pointer-events: none;
}

.neck.fit.real .dot.scale:not(.dim)::after {
  background: rgba(255, 241, 220, 0.92);
  box-shadow: 0 0 0 1px rgba(232, 93, 59, 0.5);
}

.neck.fit.real .dot.on::after {
  width: 0.88rem;
  height: 0.88rem;
  background: var(--accent);
  box-shadow:
    inset 0 0 0 1px #fff6e8,
    0 0 0 2px rgba(232, 93, 59, 0.4),
    0 0 10px rgba(232, 93, 59, 0.35);
}

.strum-lane-hint {
  margin: 0.1rem 0 0;
  flex-shrink: 0;
  text-align: center;
  font-size: 0.68rem;
  color: var(--muted);
}

@media (max-width: 720px) {
  .hint {
    display: none;
  }
}
</style>
