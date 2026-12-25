<script setup lang="ts">
import { GUITAR_PROGS } from '~/utils/guitarDemos'

const { playNote } = useAudio()

const OPEN = ['E2', 'A2', 'D3', 'G3', 'B3', 'E4'] as const
const STRING_LABELS = ['E', 'A', 'D', 'G', 'B', 'e']
/** H5 真吉他朝向：横排 1→6 弦（细→粗），品位自上而下 */
const SHEET_STRINGS = [
  { index: 5, num: 1, label: 'e' },
  { index: 4, num: 2, label: 'B' },
  { index: 3, num: 3, label: 'G' },
  { index: 2, num: 4, label: 'D' },
  { index: 1, num: 5, label: 'A' },
  { index: 0, num: 6, label: 'E' },
] as const
const FRETS = 12
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const MQ = '(max-width: 720px)'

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
const isH5 = ref(false)
const fretOpen = ref(false)
/** H5 弹层只显示一段把位，品格够大才好点 */
const fretPos = ref<'low' | 'high'>('low')
let progToken = 0
let mql: MediaQueryList | null = null

const { lockPage } = usePageScrollLock({ scrollableSelector: '.fret-panel' })

/** 弹层可见品位：低把 0–7，高把 5–12（含空弦列用 fret===0） */
const sheetFrets = computed(() => {
  const start = fretPos.value === 'low' ? 0 : 5
  return Array.from({ length: 8 }, (_, i) => start + i)
})

const soundingHint = computed(() => {
  if (!activeChord.value || capo.value === 0) return null
  return `指型 ${activeChord.value.name} + Capo ${capo.value} → 实际音高升高 ${capo.value} 半音`
})

const sheetGuide = computed(() =>
  activeChord.value
    ? `${activeChord.value.name} 指法 · 横滑扫弦 · 再点取消`
    : '横滑一行扫弦 · 轻点弹单音',
)

const openFretTip = computed(() =>
  activeChord.value ? `查看 ${activeChord.value.name} · 横滑可扫` : '横滑扫弦 · 点单音',
)

/** 手指横滑扫弦：同一行滑过哪些弦就弹哪些 */
let swipe: { fret: number; hit: Set<number>; row: HTMLElement } | null = null
const swipeFret = ref<number | null>(null)

function syncH5() {
  isH5.value = !!mql?.matches
  if (!isH5.value) fretOpen.value = false
}

function openFret() {
  if (activeChord.value) ensureFretWindowForChord(activeChord.value)
  else fretPos.value = 'low'
  fretOpen.value = true
}

function closeFret() {
  fretOpen.value = false
}

function isChordDot(stringIndex: number, fret: number) {
  if (!activeChord.value) return false
  const shape = activeChord.value.frets[stringIndex]
  if (shape == null) return false
  return shape === fret - capo.value && fret >= capo.value
}

function pluck(stringIndex: number, fret: number, velocity = 0.88, whenMs = 0, litFret = fret) {
  if (fret > 0 && fret < capo.value) return
  const relative = Math.max(0, fret - capo.value)
  const note = transpose(OPEN[stringIndex], relative + capo.value)
  const litKey = `${stringIndex}-${litFret}`
  window.setTimeout(() => {
    lit.value = litKey
    playNote('guitar', note, '4n', velocity)
    window.setTimeout(() => {
      if (lit.value === litKey) lit.value = null
    }, 160)
  }, whenMs)
}

/** 滑过某弦时实际发音品位：有和弦则跟指法，否则跟当前行 */
function swipeSoundFret(stringIndex: number, rowFret: number) {
  if (activeChord.value) {
    const shape = activeChord.value.frets[stringIndex]
    if (shape == null) return null
    return shape + capo.value
  }
  if (rowFret > 0 && rowFret < capo.value) return null
  return rowFret
}

function ringSwipeString(stringIndex: number, rowFret: number) {
  if (!swipe || swipe.hit.has(stringIndex)) return
  const f = swipeSoundFret(stringIndex, rowFret)
  swipe.hit.add(stringIndex)
  if (f == null) return
  const vel = Math.min(1, 0.72 + swipe.hit.size * 0.045)
  // 亮点跟手指所在行，发音可跟和弦指法
  pluck(stringIndex, f, vel, 0, rowFret)
}

function hitSwipeAtX(clientX: number, fret: number) {
  if (!swipe || swipe.fret !== fret) return
  const dots = [...swipe.row.querySelectorAll<HTMLElement>('.dot')]
  if (!dots.length) return
  // 按整列命中（圆点已缩小，不能只扫小圆）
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

/** 整行可滑：从品位标签或任意空隙起手都能扫 */
function onRowSwipeDown(e: PointerEvent, fret: number) {
  if (fret > 0 && fret < capo.value && !activeChord.value) return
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

function ensureFretWindowForChord(chord: (typeof CHORDS)[number]) {
  const needed = chord.frets
    .filter((f): f is number => f != null && f > 0)
    .map((f) => f + capo.value)
  if (!needed.length) {
    fretPos.value = 'low'
    return
  }
  const maxF = Math.max(...needed)
  const minF = Math.min(...needed)
  // 需要的品不在当前窗口就切把位
  if (maxF > 7 || minF >= 5) fretPos.value = maxF <= 7 ? 'low' : 'high'
  else fretPos.value = 'low'
}

function strum(chord: (typeof CHORDS)[number], dir: 'down' | 'up' = strumDir.value) {
  activeChord.value = chord
  if (fretOpen.value) ensureFretWindowForChord(chord)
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

/** 再点同一和弦 → 取消选中（清指法高亮）；换和弦则扫弦选中 */
function tapChord(chord: (typeof CHORDS)[number]) {
  if (activeChord.value?.name === chord.name) {
    activeChord.value = null
    return
  }
  strum(chord)
}

/** 切换方向；有选中和弦才再扫，勿强行默认 Em */
function setStrumDir(dir: 'down' | 'up') {
  strumDir.value = dir
  if (activeChord.value) strum(activeChord.value, dir)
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

function onKey(e: KeyboardEvent) {
  if (!fretOpen.value) return
  if (e.key === 'Escape') {
    e.preventDefault()
    closeFret()
  }
}

watch(fretOpen, (v) => {
  lockPage(v)
  if (v) nextTick(() => (document.getElementById('fret-title') as HTMLElement | null)?.focus())
})

onMounted(() => {
  mql = window.matchMedia(MQ)
  syncH5()
  mql.addEventListener('change', syncH5)
  window.addEventListener('keydown', onKey)
})

onBeforeUnmount(() => {
  stopProgression()
  mql?.removeEventListener('change', syncH5)
  window.removeEventListener('keydown', onKey)
  lockPage(false)
})
</script>

<template>
  <div class="board" :class="{ 'is-h5': isH5 }">
    <!-- H5：点和弦就响 → 开指板；扫弦方向/Capo 放弹层，少抢主路径 -->
    <div class="chords" role="group" aria-label="常用和弦，再点可取消">
      <span class="label">{{ isH5 ? '点和弦出声' : '常用和弦' }}</span>
      <button
        v-for="c in CHORDS"
        :key="c.name"
        type="button"
        :class="{ on: activeChord?.name === c.name }"
        :title="activeChord?.name === c.name ? '再点取消' : c.tip"
        :aria-pressed="activeChord?.name === c.name"
        @click="tapChord(c)"
      >
        {{ c.name }}
      </button>
      <div v-if="!isH5" class="strum-toggle" role="group" aria-label="扫弦方向">
        <button type="button" :class="{ on: strumDir === 'down' }" @click="setStrumDir('down')">↓ 下扫</button>
        <button type="button" :class="{ on: strumDir === 'up' }" @click="setStrumDir('up')">↑ 上扫</button>
      </div>
    </div>

    <button
      v-if="isH5"
      type="button"
      class="open-fret"
      :class="{ 'has-chord': !!activeChord }"
      @click="openFret"
    >
      <span class="open-fret__title">打开指板</span>
      <span class="open-fret__tip">{{ openFretTip }}</span>
    </button>

    <div class="progs" role="group" aria-label="和弦进行练习">
      <span class="label">和弦进行</span>
      <select v-model="selectedProgId" class="prog-select" :disabled="progPlaying" :title="selectedProg?.tip">
        <option v-for="p in GUITAR_PROGS" :key="p.id" :value="p.id">{{ p.name }}</option>
      </select>
      <button type="button" class="prog-play" :class="{ on: progPlaying }" @click="playProgression">
        {{ progPlaying ? '停止' : '练习' }}
      </button>
      <em v-if="selectedProg?.tip && !isH5" class="prog-tip">{{ selectedProg.tip }}</em>
    </div>

    <div v-if="!isH5" class="capo-row">
      <span class="label">Capo</span>
      <input v-model.number="capo" type="range" min="0" max="7" step="1" />
      <em>{{ capo === 0 ? '无' : `${capo} 品` }}</em>
      <p v-if="soundingHint" class="capo-hint">{{ soundingHint }}</p>
    </div>

    <!-- 桌面：页内指板 -->
    <div v-if="!isH5" class="neck-wrap">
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

    <p v-if="!isH5" class="hint">
      标准调弦 E–A–D–G–B–e。选和弦会点亮指法；Capo 升高调性。示范进行可听上海滩风、月亮代表我的心等。
    </p>

    <Teleport to="body">
      <div
        v-if="fretOpen"
        class="fret-root"
        role="dialog"
        aria-modal="true"
        aria-labelledby="fret-title"
      >
        <button type="button" class="fret-backdrop" aria-label="关闭" @click="closeFret" />
        <div class="fret-panel">
          <header class="fret-bar">
            <div class="fret-bar__text">
              <h2 id="fret-title" tabindex="-1">指板</h2>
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
              <button id="fret-close" type="button" class="fret-close" aria-label="关闭" @click="closeFret">
                ×
              </button>
            </div>
          </header>

          <div class="fret-chords" role="group" aria-label="快速和弦，再点可取消">
            <button
              v-for="c in CHORDS"
              :key="`sheet-${c.name}`"
              type="button"
              :class="{ on: activeChord?.name === c.name }"
              :aria-pressed="activeChord?.name === c.name"
              :title="activeChord?.name === c.name ? '再点取消' : c.tip"
              @click="tapChord(c)"
            >
              {{ c.name }}
            </button>
          </div>

          <div class="sheet-tools">
            <div v-if="activeChord" class="sheet-strum" role="group" aria-label="再扫一遍">
              <button type="button" :class="{ on: strumDir === 'down' }" @click="setStrumDir('down')">再下扫</button>
              <button type="button" :class="{ on: strumDir === 'up' }" @click="setStrumDir('up')">再上扫</button>
            </div>
            <div class="sheet-capo-line" title="变调夹：把琴整体升高半音">
              <span class="capo-slide-label">变调夹</span>
              <input v-model.number="capo" type="range" min="0" max="7" step="1" aria-label="变调夹品位" />
              <em>{{ capo === 0 ? '不夹' : capo + '品' }}</em>
            </div>
          </div>

          <div class="neck-wrap sheet real">
            <div class="string-head" aria-hidden="true">
              <span class="fret-gutter" />
              <span v-for="s in SHEET_STRINGS" :key="s.num" class="string-head__item">
                <em>{{ s.num }}</em>{{ s.label }}
              </span>
            </div>
            <div class="neck fit real" role="group" aria-label="吉他指板，横滑扫弦">
              <div class="string-wires" aria-hidden="true">
                <i
                  v-for="(s, wi) in SHEET_STRINGS"
                  :key="'gw-' + s.num"
                  class="wire"
                  :style="{ '--thick': `${1.45 + wi * 0.32}px` }"
                />
              </div>
              <div
                v-for="fret in sheetFrets"
                :key="'sf-' + fret"
                class="fret-row"
                :class="{ open: fret === 0, capo: fret === capo && capo > 0, swiping: swipeFret === fret }"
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
                  :class="{
                    on: lit === s.index + '-' + fret,
                    chord: isChordDot(s.index, fret),
                    muted: fret > 0 && fret < capo && !activeChord,
                  }"
                  :disabled="fret > 0 && fret < capo && !activeChord"
                  :aria-label="s.num + '弦 ' + s.label + ' ' + fret + ' 品'"
                />
              </div>
            </div>
            <p class="strum-lane-hint" aria-hidden="true">← 在任意一行横滑即可扫弦 →</p>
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

.open-fret {
  display: grid;
  gap: 0.15rem;
  justify-items: start;
  width: 100%;
  padding: 0.85rem 1rem;
  border-radius: 14px;
  border: 1px solid color-mix(in srgb, var(--wood) 40%, var(--line));
  background:
    linear-gradient(120deg, color-mix(in srgb, var(--wood) 22%, transparent), transparent 60%),
    var(--panel-solid);
  text-align: left;
  box-shadow: 0 8px 22px color-mix(in srgb, var(--wood) 12%, transparent);
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.open-fret.has-chord {
  border-color: color-mix(in srgb, var(--wood) 55%, var(--line));
  box-shadow: 0 10px 26px color-mix(in srgb, var(--wood) 18%, transparent);
}

.open-fret__title {
  font-family: var(--font-display);
  font-size: 1.12rem;
  font-weight: 700;
  color: var(--ink);
}

.open-fret__tip {
  font-size: 0.76rem;
  color: var(--muted);
}

.open-fret.has-chord .open-fret__tip {
  color: var(--wood);
  font-weight: 600;
}

.board.is-h5 {
  gap: 0.55rem;
}

.board.is-h5 .progs {
  opacity: 0.92;
}

.neck-wrap {
  display: grid;
  grid-template-columns: 28px minmax(0, 1fr);
  gap: 0.35rem;
  align-items: stretch;
  min-width: 0;
  max-width: 100%;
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
  grid-template-columns: 10px repeat(13, var(--fret-col));
  gap: 0;
  padding: 1.1rem 0.8rem 1.4rem;
  border-radius: var(--radius);
  background: linear-gradient(90deg, #6e4228, #a06a3d 18%, #c48952 50%, #8b5e3c 82%, #5c3a24);
  box-shadow: var(--shadow);
  min-width: 0;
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
  min-width: var(--fret-col);
}

.fret-col.capo {
  background: rgba(255, 245, 220, 0.22);
  box-shadow: inset 0 0 0 2px rgba(255, 230, 180, 0.65);
}

.dot {
  height: var(--fret-dot);
  min-height: var(--fret-dot);
  border-radius: 999px;
  background: rgba(20, 20, 20, 0.18);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.12);
  transition: background 0.12s ease, transform 0.12s ease;
  touch-action: manipulation;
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

/* —— H5 指板弹层：底部 Sheet，竖屏直接弹，不旋转 —— */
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

.sheet-tools {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 0.35rem;
  flex-shrink: 0;
  min-width: 0;
}

.sheet-strum {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  flex-shrink: 0;
}

.sheet-strum button {
  min-height: 1.75rem;
  padding: 0.18rem 0.62rem;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--panel);
  font-size: 0.74rem;
  font-weight: 600;
  color: var(--ink-soft);
}

.sheet-strum button.on {
  background: var(--wood);
  border-color: transparent;
  color: #fff8f0;
}

/* 变调夹一整行：标签 + 滑条 + 状态 */
.sheet-capo-line {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  flex: 1 1 auto;
  min-width: 0;
  min-height: 1.75rem;
}

.sheet-capo-line .capo-slide-label {
  flex-shrink: 0;
  font-size: 0.74rem;
  font-weight: 600;
  color: var(--ink-soft);
}

.sheet-capo-line input[type='range'] {
  flex: 1 1 auto;
  min-width: 4rem;
  width: 100%;
  height: 1.2rem;
  margin: 0;
  accent-color: var(--wood);
}

.sheet-capo-line em {
  flex-shrink: 0;
  min-width: 2.2rem;
  font-style: normal;
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--wood);
  text-align: right;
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

.fret-chords {
  display: flex;
  flex-wrap: nowrap;
  gap: 0.35rem;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  padding-bottom: 0.1rem;
  flex-shrink: 0;
  min-width: 0;
}

.fret-chords::-webkit-scrollbar {
  display: none;
}

.fret-chords button {
  flex: 0 0 auto;
  min-height: 1.9rem;
  padding: 0.22rem 0.62rem;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--panel);
  font-size: 0.76rem;
  font-weight: 700;
}

.fret-chords button.on {
  background: var(--wood);
  border-color: transparent;
  color: #fff8f0;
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

/* H5：真吉他 —— 横排 1–6 弦，品位从上往下（琴头在上） */
.neck-wrap.sheet.real {
  flex: 1 1 auto;
  min-height: 12rem;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  grid-template-columns: unset;
}

.string-head {
  display: grid;
  /* 与 .fret-row 同列宽，保证弦号对准 */
  grid-template-columns: 1.55rem repeat(6, minmax(0, 1fr));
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
  /* 左右 padding 与 .string-head 一致，弦号才对准 */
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

/* 连续金属弦：对齐每弦列中心，细→粗 */
.string-wires {
  position: absolute;
  z-index: 0;
  inset: 0.35rem 0.4rem 0.45rem calc(1.55rem + 0.4rem);
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  pointer-events: none;
}

.string-wires .wire {
  display: block;
  width: var(--thick, 1.8px);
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
  grid-template-columns: 1.55rem repeat(6, minmax(0, 1fr));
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

.fret-row.capo {
  background: rgba(255, 245, 220, 0.22);
  box-shadow: inset 0 0 0 2px rgba(255, 230, 180, 0.55);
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

/* 默认只露弦；按下/和弦才显柔和指位，避免圆点突兀 */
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
  width: 0.85rem;
  height: 0.85rem;
  max-width: 0.85rem;
  max-height: 0.85rem;
  background: #fff6e8;
  box-shadow:
    0 0 0 1.5px rgba(255, 236, 200, 0.7),
    0 0 8px rgba(255, 240, 210, 0.55);
  transform: scale(1.05);
}

.neck.fit.real .dot.chord {
  width: 0.78rem;
  height: 0.78rem;
  max-width: 0.78rem;
  max-height: 0.78rem;
  background: rgba(232, 93, 59, 0.92);
  box-shadow:
    inset 0 0 0 1px rgba(255, 246, 232, 0.85),
    0 0 0 1.5px rgba(232, 93, 59, 0.35);
}

.neck.fit.real .dot.muted {
  opacity: 0;
}

.strum-lane-hint {
  margin: 0.1rem 0 0;
  flex-shrink: 0;
  text-align: center;
  font-size: 0.68rem;
  color: var(--muted);
  letter-spacing: 0.02em;
}

@media (max-width: 720px) {
  .board {
    gap: 0.55rem;
  }

  .chords > button,
  .strum-toggle button {
    padding: 0.32rem 0.65rem;
    font-size: 0.78rem;
  }

  .progs {
    padding: 0.45rem 0.55rem;
    gap: 0.35rem 0.45rem;
    border-radius: 12px;
  }

  .prog-select,
  .prog-play {
    min-height: 2.1rem;
    font-size: 0.8rem;
  }

  .prog-select {
    padding: 0.3rem 1.7rem 0.3rem 0.7rem;
  }

  .prog-play {
    padding: 0.3rem 0.85rem;
  }

  .prog-tip,
  .capo-hint,
  .hint {
    display: none;
  }
}
</style>
