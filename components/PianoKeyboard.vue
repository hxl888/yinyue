<script setup lang="ts">
const { attack, release, releaseAll } = useAudio()

const octave = ref(0) // 0 => C3 base, -1 C2, +1 C4
/** Click latches; Space is hold-only and OR'd in. */
const latched = ref(false)
const spaceHeld = ref(false)
const sustain = computed(() => latched.value || spaceHeld.value)
const COUNT = 25
const lastNotes = ref<string[]>([])
const MQ = '(max-width: 720px)'
const ORIENT = '(orientation: portrait)'
const isH5 = ref(false)
/** 竖屏时 CSS 转成横排琴键；真横屏不再转 */
const isPortrait = ref(true)
const boardOpen = ref(false)
let mql: MediaQueryList | null = null
let orientMql: MediaQueryList | null = null

const { lockPage } = usePageScrollLock({ scrollableSelector: '.board-panel' })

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

/** H5 页内白键试音：当前起点起一个八度的白键 */
const trialWhites = computed(() => keys.value.whites.slice(0, 8))

const active = reactive(new Set<string>())
const sustained = reactive(new Set<string>())

const sheetGuide = computed(() =>
  sustain.value ? '延音已开 · 按键可叠音' : '横排琴键 · 按住出声 · 点延音可锁定',
)

const openBoardTip = computed(() =>
  sustain.value ? '延音已开 · 横屏琴键' : '横屏完整键盘 · 黑键与力度',
)

function velocityFromEvent(e: PointerEvent, el: HTMLElement) {
  if (e.pressure > 0 && e.pressure < 1) return 0.25 + e.pressure * 0.75
  // 用元素本地坐标：横屏 CSS rotate 后 getBoundingClientRect 会偏
  const h = el.offsetHeight || 1
  const y = typeof e.offsetY === 'number' ? e.offsetY / h : 0.45
  // 靠近键根更响，靠近键尖更轻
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

function syncH5() {
  isH5.value = !!mql?.matches
  if (!isH5.value) boardOpen.value = false
}

function syncOrient() {
  isPortrait.value = !!orientMql?.matches
}

function openBoard() {
  boardOpen.value = true
}

function closeBoard() {
  boardOpen.value = false
}

function onKeyDown(e: KeyboardEvent) {
  if (boardOpen.value && e.key === 'Escape') {
    e.preventDefault()
    closeBoard()
    return
  }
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

watch(boardOpen, (v) => {
  lockPage(v)
  if (v) nextTick(() => (document.getElementById('piano-board-title') as HTMLElement | null)?.focus())
})

onMounted(() => {
  mql = window.matchMedia(MQ)
  orientMql = window.matchMedia(ORIENT)
  syncH5()
  syncOrient()
  mql.addEventListener('change', syncH5)
  orientMql.addEventListener('change', syncOrient)
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown)
  window.removeEventListener('keyup', onKeyUp)
  mql?.removeEventListener('change', syncH5)
  orientMql?.removeEventListener('change', syncOrient)
  lockPage(false)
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
  <div class="wrap" :class="{ 'is-h5': isH5 }">
    <!-- H5：页内白键试音 → 开琴键；完整键盘进底部 Sheet -->
    <template v-if="isH5">
      <div class="toolbar compact">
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
          延音 {{ sustain ? '开' : '关' }}
        </button>
      </div>

      <div class="trial" role="group" aria-label="白键试音，按住出声">
        <span class="label">白键试音</span>
        <button
          v-for="key in trialWhites"
          :key="'trial-' + key.note"
          type="button"
          class="trial-key"
          :class="{ on: active.has(key.note) || sustained.has(key.note) }"
          :aria-label="key.note"
          @pointerdown.prevent="onPointerDown(key.note, $event)"
          @pointerup="up(key.note)"
          @pointercancel="up(key.note)"
        >
          {{ key.label }}
        </button>
      </div>

      <button type="button" class="open-board" :class="{ 'has-sustain': sustain }" @click="openBoard">
        <span class="open-board__title">打开琴键</span>
        <span class="open-board__tip">{{ openBoardTip }}</span>
      </button>
    </template>

    <!-- 桌面：页内全键盘 -->
    <template v-else>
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
    </template>

    <Teleport to="body">
      <div
        v-if="boardOpen"
        class="board-root"
        role="dialog"
        aria-modal="true"
        aria-labelledby="piano-board-title"
      >
        <button type="button" class="board-backdrop" aria-label="关闭" @click="closeBoard" />
        <div class="board-panel" :class="{ 'is-portrait': isPortrait }">
          <header class="board-bar">
            <div class="board-bar__text">
              <h2 id="piano-board-title" tabindex="-1">琴键</h2>
              <p>{{ sheetGuide }}</p>
            </div>
            <div class="board-bar__actions">
              <div class="oct-range" role="group" aria-label="八度">
                <button type="button" :disabled="octave <= -1" @click="shiftOctave(-1)">−</button>
                <em>{{ rangeLabel }}</em>
                <button type="button" :disabled="octave >= 2" @click="shiftOctave(1)">+</button>
              </div>
              <button
                type="button"
                class="pedal sheet"
                :class="{ on: sustain }"
                :aria-pressed="latched"
                title="点击开关；也可按住空格"
                @click="toggleLatch"
                @keydown.space.prevent.stop="toggleLatch"
              >
                延音 {{ sustain ? '开' : '关' }}
              </button>
              <button id="piano-board-close" type="button" class="board-close" aria-label="关闭" @click="closeBoard">
                ×
              </button>
            </div>
          </header>

          <p v-if="lastNotes.length" class="now-playing sheet" aria-live="polite">
            {{ lastNotes.join(' · ') }}
          </p>

          <div class="board sheet" role="group" aria-label="钢琴键盘，横排">
            <button
              v-for="key in keys.whites"
              :key="'sheet-w-' + key.note"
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
              :key="'sheet-b-' + key.note"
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
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.wrap {
  display: grid;
  gap: 0.9rem;
}

.wrap.is-h5 {
  gap: 0.55rem;
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  align-items: center;
  justify-content: space-between;
}

.toolbar.compact {
  gap: 0.4rem;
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

.label {
  font-size: 0.85rem;
  color: var(--muted);
  margin-right: 0.15rem;
}

.trial {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem;
}

.trial-key {
  min-width: 2.1rem;
  min-height: 2.1rem;
  padding: 0.28rem 0.55rem;
  border-radius: 10px;
  border: 1px solid var(--line);
  background: linear-gradient(180deg, #fbfcfd, #e7ecef);
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--ink-soft);
  touch-action: none;
}

.trial-key.on {
  background: linear-gradient(180deg, #fff4ef, #f2cfc2);
  border-color: color-mix(in srgb, var(--accent) 40%, var(--line));
  color: var(--ink);
}

.open-board {
  display: grid;
  gap: 0.15rem;
  justify-items: start;
  width: 100%;
  padding: 0.85rem 1rem;
  border-radius: 14px;
  border: 1px solid color-mix(in srgb, var(--teal) 35%, var(--line));
  background:
    linear-gradient(120deg, color-mix(in srgb, var(--teal) 16%, transparent), transparent 60%),
    var(--panel-solid);
  text-align: left;
  box-shadow: 0 8px 22px color-mix(in srgb, var(--teal) 10%, transparent);
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.open-board.has-sustain {
  border-color: color-mix(in srgb, var(--accent) 45%, var(--line));
  box-shadow: 0 10px 26px color-mix(in srgb, var(--accent) 14%, transparent);
}

.open-board__title {
  font-family: var(--font-display);
  font-size: 1.12rem;
  font-weight: 700;
  color: var(--ink);
}

.open-board__tip {
  font-size: 0.76rem;
  color: var(--muted);
}

.open-board.has-sustain .open-board__tip {
  color: var(--accent);
  font-weight: 600;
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

/* —— H5 琴键弹层：横屏铺满（竖屏 CSS 转横，真横屏直接铺） —— */
.board-root {
  position: fixed;
  inset: 0;
  z-index: 90;
}

.board-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(18, 14, 10, 0.72);
}

.board-panel {
  position: absolute;
  z-index: 1;
  inset: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding:
    max(0.45rem, env(safe-area-inset-top))
    max(0.55rem, env(safe-area-inset-right))
    max(0.45rem, env(safe-area-inset-bottom))
    max(0.55rem, env(safe-area-inset-left));
  box-sizing: border-box;
  background: var(--panel-solid);
  border: none;
  overscroll-behavior: contain;
  animation: board-fade 0.2s ease both;
}

/* 竖屏：整块转成横排，琴键沿长边铺开 */
.board-panel.is-portrait {
  inset: auto;
  top: 50%;
  left: 50%;
  width: 100dvh;
  height: 100dvw;
  max-width: none;
  max-height: none;
  padding:
    max(0.4rem, env(safe-area-inset-left))
    max(0.5rem, env(safe-area-inset-top))
    max(0.4rem, env(safe-area-inset-right))
    max(0.5rem, env(safe-area-inset-bottom));
  transform: translate(-50%, -50%) rotate(90deg);
  animation: board-land 0.22s ease both;
}

@keyframes board-fade {
  from {
    opacity: 0.55;
  }
  to {
    opacity: 1;
  }
}

@keyframes board-land {
  from {
    opacity: 0.55;
    transform: translate(-50%, -50%) rotate(90deg) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translate(-50%, -50%) rotate(90deg);
  }
}

.board-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.45rem;
  flex-shrink: 0;
  min-width: 0;
}

.board-bar__text {
  min-width: 0;
  flex: 1 1 auto;
}

.board-bar__text h2 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1rem;
}

.board-bar__text p {
  margin: 0.05rem 0 0;
  font-size: 0.68rem;
  color: var(--muted);
  line-height: 1.25;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.board-bar__actions {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  flex-shrink: 0;
}

.oct-range {
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
  min-height: 1.7rem;
  padding: 0.08rem 0.22rem;
  border-radius: 10px;
  border: 1px solid var(--line);
  background: var(--panel);
}

.oct-range button {
  width: 1.55rem;
  height: 1.55rem;
  border-radius: 8px;
  border: none;
  background: transparent;
  font-size: 1rem;
  font-weight: 700;
  color: var(--ink-soft);
  line-height: 1;
}

.oct-range button:disabled {
  opacity: 0.35;
}

.oct-range em {
  font-style: normal;
  font-size: 0.66rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--ink);
  min-width: 4.4rem;
  text-align: center;
}

.board-close {
  flex-shrink: 0;
  width: 2.1rem;
  height: 2.1rem;
  border-radius: 999px;
  background: var(--panel);
  border: 1px solid var(--line);
  color: var(--ink-soft);
  font-size: 1.3rem;
  line-height: 1;
}

.pedal.sheet {
  min-height: 1.7rem;
  padding: 0.18rem 0.65rem;
  font-size: 0.72rem;
}

.now-playing.sheet {
  margin: 0;
  flex-shrink: 0;
  font-size: 0.7rem;
}

.board.sheet {
  flex: 1 1 auto;
  min-height: 0;
  height: auto;
  border-radius: 10px;
}

.board.sheet .white span {
  bottom: 0.45rem;
  font-size: 0.7rem;
  font-weight: 600;
}

.board.sheet .black {
  height: 56%;
}

@media (max-width: 720px) {
  .toolbar.compact .oct button,
  .toolbar.compact .pedal {
    padding: 0.28rem 0.55rem;
    font-size: 0.72rem;
  }

  .toolbar.compact .oct span {
    font-size: 0.72rem;
    min-width: 4.8rem;
  }

  .label {
    font-size: 0.78rem;
  }

  .trial-key {
    min-width: 1.95rem;
    min-height: 1.95rem;
    padding: 0.22rem 0.45rem;
    font-size: 0.74rem;
  }
}
</style>
