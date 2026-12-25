<script setup lang="ts">
import { useAudio } from '~/composables/useAudio'
import { usePageScrollLock } from '~/composables/usePageScrollLock'
import { useTuner } from '~/composables/useTuner'
import type { InstrumentId } from '~/utils/samples'
import {
  analyzeFrequency,
  getInstrumentTuning,
  midiToNote,
  nearestString,
  noteToFreq,
  type TuningMode,
} from '~/utils/tunings'

const props = withDefaults(
  defineProps<{
    open: boolean
    instrument: InstrumentId
    title: string
    /** dialog = 演奏页弹层；page = 独立调音页内嵌 */
    variant?: 'dialog' | 'page'
  }>(),
  { variant: 'dialog' },
)

const emit = defineEmits<{ close: [] }>()

const isPage = computed(() => props.variant === 'page')

const tuning = computed(() => getInstrumentTuning(props.instrument))
const modes = computed(() => tuning.value?.modes ?? [])
const modeId = ref('standard')
const mode = computed<TuningMode | null>(() => {
  const list = modes.value
  if (!list.length) return null
  return list.find((m) => m.id === modeId.value) ?? list[0]
})
const strings = computed(() => mode.value?.strings ?? [])

const autoRecognize = ref(true)
const precise = ref(false)
const selectedIndex = ref(0)
const modeMenuOpen = ref(false)
const modeRowEl = ref<HTMLElement | null>(null)

const { permission, listening, reading, errorMsg, start, stop } = useTuner()
const { playNote, start: startAudio } = useAudio()
const { lockPage } = usePageScrollLock({ scrollableSelector: '.tuner-body' })

const inTuneCents = computed(() => (precise.value ? 3 : 8))
const canChangeMode = computed(() => modes.value.length > 1)

watch(
  () => props.open,
  async (v) => {
    // 独立页不锁底页（本身就是主内容）
    lockPage(v && !isPage.value)
    modeMenuOpen.value = false
    if (v) {
      const first = modes.value[0]
      if (first) modeId.value = first.id
      selectedIndex.value = 0
      await nextTick()
      if (!isPage.value) {
        ;(document.getElementById('tuner-close') as HTMLButtonElement | null)?.focus()
      }
      await start()
    } else {
      stop()
    }
  },
  { immediate: true },
)

watch(
  () => props.instrument,
  async () => {
    if (!props.open) return
    const first = modes.value[0]
    if (first) modeId.value = first.id
    selectedIndex.value = 0
    modeMenuOpen.value = false
    stop()
    await start()
  },
)

watch(modeId, () => {
  selectedIndex.value = 0
})

const target = computed(() => {
  const s = strings.value[selectedIndex.value]
  return s ?? null
})

const detected = computed(() => {
  const r = reading.value
  if (!r) return null
  return analyzeFrequency(r.freq)
})

/** Cents vs locked / auto-matched string (or chromatic nearest). */
const centsVsTarget = computed(() => {
  const r = reading.value
  if (!r || !tuning.value) return null

  if (tuning.value.kind === 'strings' && autoRecognize.value) {
    const hit = nearestString(r.freq, strings.value)
    if (!hit) {
      // Outside open-string band — still show chromatic for feedback
      const a = analyzeFrequency(r.freq)
      return a ? { cents: a.cents, note: a.note, autoIndex: null as number | null } : null
    }
    return {
      cents: hit.cents,
      note: strings.value[hit.index]?.note ?? '',
      autoIndex: hit.index,
    }
  }

  const t = target.value
  if (!t) return null
  const f0 = noteToFreq(t.note)
  if (f0 == null) return null
  const cents = 1200 * Math.log2(r.freq / f0)
  return { cents, note: t.note, autoIndex: null as number | null }
})

watch(
  () => centsVsTarget.value?.autoIndex,
  (idx) => {
    if (autoRecognize.value && idx != null && idx !== selectedIndex.value) {
      selectedIndex.value = idx
    }
  },
)

const needlePct = computed(() => {
  const c = centsVsTarget.value?.cents
  if (c == null) return 50
  // Map ±50 cents → 0–100%
  const clamped = Math.max(-50, Math.min(50, c))
  return 50 + (clamped / 50) * 50
})

const status = computed(() => {
  const c = centsVsTarget.value?.cents
  if (c == null || !reading.value) {
    return { label: '拨响琴弦开始调音', tone: 'idle' as const }
  }
  const abs = Math.abs(c)
  if (abs <= inTuneCents.value) return { label: '音准正确', tone: 'ok' as const }
  if (c < 0) return { label: '偏低 · 往上拧', tone: 'flat' as const }
  return { label: '偏高 · 往下拧', tone: 'sharp' as const }
})

const freqLabel = computed(() => {
  const r = reading.value
  if (!r) return '—'
  const note = detected.value?.note ?? midiToNote(Math.round(69 + 12 * Math.log2(r.freq / 440)))
  return `${note} · ${r.freq.toFixed(1)} Hz`
})

const centsLabel = computed(() => {
  const c = centsVsTarget.value?.cents
  if (c == null) return ''
  const sign = c > 0 ? '+' : ''
  return `${sign}${c.toFixed(1)} ¢`
})

async function playStringNote(i: number) {
  const s = strings.value[i]
  if (!s) return
  const map: Partial<Record<InstrumentId, 'guitar' | 'bass' | 'violin' | 'piano' | 'suona'>> = {
    guitar: 'guitar',
    bass: 'bass',
    violin: 'violin',
    piano: 'piano',
    suona: 'suona',
  }
  const id = map[props.instrument]
  if (!id) return
  // 每次都 ensure 当前乐器采样（勿只看 started：换贝斯/小提琴等时可能尚未加载）
  try {
    await startAudio(id)
  } catch {
    return
  }
  playNote(id, s.note, '2n', 0.85)
}

function selectString(i: number) {
  selectedIndex.value = i
  if (autoRecognize.value) autoRecognize.value = false
  void playStringNote(i)
}

function pickMode(id: string) {
  modeId.value = id
  modeMenuOpen.value = false
}

function onDocPointerDown(e: PointerEvent) {
  if (!modeMenuOpen.value) return
  const t = e.target
  if (t instanceof Node && modeRowEl.value?.contains(t)) return
  modeMenuOpen.value = false
}

watch(modeMenuOpen, (open) => {
  if (typeof document === 'undefined') return
  if (open) {
    // next tick so the opening click itself doesn't immediately close
    nextTick(() => document.addEventListener('pointerdown', onDocPointerDown, true))
  } else {
    document.removeEventListener('pointerdown', onDocPointerDown, true)
  }
})

async function playReference() {
  await playStringNote(selectedIndex.value)
}

async function enableMic() {
  await start()
}

function onKey(e: KeyboardEvent) {
  if (!props.open) return
  if (e.key === 'Escape') {
    e.preventDefault()
    if (modeMenuOpen.value) {
      modeMenuOpen.value = false
      return
    }
    if (!isPage.value) emit('close')
  }
}

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  document.removeEventListener('pointerdown', onDocPointerDown, true)
  stop()
  lockPage(false)
})

const stringCount = computed(() => strings.value.length)
const headKind = computed(() => {
  if (props.instrument === 'guitar') return 'guitar' as const
  if (props.instrument === 'bass') return 'bass' as const
  if (props.instrument === 'violin') return 'violin' as const
  return 'guitar' as const
})

const bubbleShort = computed(() => {
  const s = target.value
  if (!s) return '选择目标音'
  return `请拨动${s.label}弦`
})
</script>

<template>
  <Teleport to="body" :disabled="isPage">
    <div
      v-if="open && tuning"
      class="tuner-root"
      :class="{ 'is-page': isPage }"
      :role="isPage ? undefined : 'dialog'"
      :aria-modal="isPage ? undefined : 'true'"
      aria-labelledby="tuner-title"
    >
      <button
        v-if="!isPage"
        type="button"
        class="backdrop"
        aria-label="关闭"
        @click="emit('close')"
      />
      <div class="panel">
        <header class="head">
          <div>
            <p class="eyebrow">调音器</p>
            <h2 id="tuner-title">{{ title }}</h2>
          </div>
          <button
            v-if="!isPage"
            id="tuner-close"
            type="button"
            class="close"
            aria-label="关闭"
            @click="emit('close')"
          >
            ×
          </button>
        </header>

        <div class="tuner-body">
          <div class="opts">
            <label
              class="chk"
              title="开启后「音准正确」更严：约 ±3 音分；关闭约 ±8 音分"
            >
              <input v-model="precise" type="checkbox" />
              <span>专业级精准度</span>
            </label>
            <label class="chk" title="自动判断当前最接近哪根弦 / 哪个音">
              <input v-model="autoRecognize" type="checkbox" />
              <span>自动识别</span>
            </label>
          </div>

          <div v-if="canChangeMode" ref="modeRowEl" class="mode-row">
            <button
              type="button"
              class="mode-btn"
              :aria-expanded="modeMenuOpen"
              @click="modeMenuOpen = !modeMenuOpen"
            >
              <span>{{ mode?.name ?? '调弦模式' }}</span>
              <em>更换模式</em>
            </button>
            <ul v-if="modeMenuOpen" class="mode-menu" role="listbox">
              <li v-for="m in modes" :key="m.id">
                <button
                  type="button"
                  role="option"
                  :aria-selected="m.id === modeId"
                  @click="pickMode(m.id)"
                >
                  {{ m.name }}
                </button>
              </li>
            </ul>
          </div>
          <p v-else class="mode-label">{{ mode?.name ?? '调弦模式' }}</p>

          <p class="guide">{{ status.label }}</p>

          <div class="meter" :data-tone="status.tone">
            <div class="meter-grid" aria-hidden="true">
              <span v-for="n in 11" :key="n" class="tick" />
            </div>
            <div class="center-mark" aria-hidden="true" />
            <div
              class="needle"
              :style="{ left: `${needlePct}%` }"
              :class="{ live: !!reading }"
            />
            <div class="meter-readout">
              <strong>{{ freqLabel }}</strong>
              <span v-if="centsLabel" class="cents">{{ centsLabel }}</span>
            </div>

            <div
              v-if="permission === 'denied' || permission === 'unsupported' || permission === 'pending'"
              class="perm"
            >
              <p>
                <template v-if="permission === 'pending'">正在请求麦克风权限…</template>
                <template v-else-if="permission === 'unsupported'">当前浏览器不支持录音。</template>
                <template v-else>{{ errorMsg || '未开启麦克风权限，无法识别音高。' }}</template>
              </p>
              <button
                v-if="permission === 'denied'"
                type="button"
                class="perm-btn"
                @click="enableMic"
              >
                去开启
              </button>
            </div>
          </div>

          <div
            class="stage"
            :data-kind="tuning.kind"
            :data-strings="stringCount"
            :data-instrument="instrument"
          >
            <div class="speech" role="status">
              <strong>{{ bubbleShort }}</strong>
              <span>音量调大，麦克风尽量靠近声源</span>
            </div>

            <TunerHeadstock
              v-if="tuning.kind === 'strings'"
              :kind="headKind"
              :active-index="selectedIndex"
              :count="stringCount"
            />

            <div v-else class="chromatic-art" aria-hidden="true">
              <span class="piano-bars">
                <i v-for="n in 7" :key="n" :class="{ black: [2, 4, 6].includes(n) }" />
              </span>
            </div>

            <div class="string-pads">
              <button
                v-for="(s, i) in strings"
                :key="s.note + '-pad-' + i"
                type="button"
                class="pad"
                :class="{ on: i === selectedIndex }"
                :aria-pressed="i === selectedIndex"
                :title="`${s.label} · ${s.note}`"
                @click="selectString(i)"
              >
                <strong>{{ s.label }}</strong>
              </button>
            </div>
          </div>

          <div class="actions">
            <button type="button" class="ref" @click="playReference">
              听标准音
            </button>
            <button
              v-if="!listening && permission !== 'pending'"
              type="button"
              class="listen"
              @click="enableMic"
            >
              重新开麦
            </button>
            <span v-else-if="listening" class="live-tag">聆听中</span>
          </div>

          <p v-if="target" class="hint">{{ target.tip }} · A4 = 440 Hz</p>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.tuner-root {
  position: fixed;
  inset: 0;
  z-index: 85;
  display: grid;
  place-items: end center;
  padding: 0;
}

.tuner-root.is-page {
  position: relative;
  inset: auto;
  z-index: auto;
  display: block;
  padding: 0;
}

.tuner-root.is-page .panel {
  max-width: 28rem;
  max-height: none;
  margin: 0 auto;
  border-radius: 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.35);
  align-self: auto;
  justify-self: auto;
  animation: none;
}

.backdrop {
  position: absolute;
  inset: 0;
  background: rgba(20, 32, 24, 0.45);
  backdrop-filter: blur(3px);
}

.panel {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 28rem;
  max-height: min(92vh, 720px);
  display: flex;
  flex-direction: column;
  border-radius: 16px 16px 0 0;
  /* Match commercial tuner: dark stage */
  background:
    radial-gradient(120% 80% at 50% 70%, #2a2218 0%, #12100e 55%, #0a0908 100%);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-bottom: none;
  box-shadow: 0 -16px 48px rgba(0, 0, 0, 0.45);
  color: #f2eee6;
  overscroll-behavior: contain;
  animation: sheet-up 0.28s ease both;
  margin: 0;
  align-self: end;
  justify-self: center;
}

.head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.85rem 1rem 0.45rem;
  flex-shrink: 0;
}

.eyebrow {
  margin: 0;
  font-size: 0.62rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #f0c14a;
  font-weight: 700;
}

h2 {
  margin: 0.1rem 0 0;
  font-family: var(--font-display);
  font-size: 1.25rem;
  letter-spacing: -0.02em;
  color: #fff;
}

.close {
  width: 2rem;
  height: 2rem;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(255, 255, 255, 0.08);
  font-size: 1.25rem;
  line-height: 1;
  color: rgba(255, 255, 255, 0.75);
}

.tuner-body {
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 0 1rem 1.1rem;
  -webkit-overflow-scrolling: touch;
}

.opts {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem 1rem;
  margin-bottom: 0.55rem;
}

.chk {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.78rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.78);
  cursor: pointer;
}

.chk input {
  accent-color: #f0c14a;
  width: 0.95rem;
  height: 0.95rem;
}

.mode-row {
  position: relative;
  margin-bottom: 0.55rem;
}

.mode-btn {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.45rem 0.7rem;
  min-height: 2.1rem;
  border-radius: 10px;
  border: 1px solid rgba(240, 193, 74, 0.45);
  background: rgba(255, 255, 255, 0.06);
  font-size: 0.82rem;
  font-weight: 700;
  color: #fff;
}

.mode-btn em {
  font-style: normal;
  font-size: 0.72rem;
  font-weight: 700;
  color: #1a1408;
  background: #f0c14a;
  padding: 0.2rem 0.55rem;
  border-radius: 8px;
}

.mode-label {
  margin: 0 0 0.55rem;
  text-align: center;
  font-size: 0.8rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.55);
  letter-spacing: 0.04em;
}

.mode-menu {
  position: absolute;
  left: 0;
  right: 0;
  top: calc(100% + 4px);
  z-index: 2;
  margin: 0;
  padding: 0.25rem;
  list-style: none;
  border-radius: 10px;
  background: #1c1914;
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.5);
}

.mode-menu button {
  width: 100%;
  text-align: left;
  padding: 0.45rem 0.65rem;
  border-radius: 8px;
  font-size: 0.82rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.78);
}

.mode-menu button[aria-selected='true'],
.mode-menu button:hover {
  background: rgba(240, 193, 74, 0.16);
  color: #f0c14a;
}

.guide {
  margin: 0 0 0.4rem;
  text-align: center;
  font-size: 0.84rem;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.88);
}

.meter {
  position: relative;
  height: 7.2rem;
  border-radius: 12px;
  background:
    linear-gradient(180deg, rgba(20, 32, 24, 0.92), rgba(20, 32, 24, 0.82)),
    repeating-linear-gradient(
      90deg,
      transparent 0,
      transparent 9%,
      rgba(255, 255, 255, 0.04) 9%,
      rgba(255, 255, 255, 0.04) 10%
    );
  overflow: hidden;
  border: 1px solid rgba(20, 32, 24, 0.35);
}

.meter-grid {
  position: absolute;
  inset: 0.55rem 0.75rem 2.2rem;
  display: flex;
  justify-content: space-between;
  pointer-events: none;
}

.tick {
  width: 1px;
  height: 100%;
  background: rgba(255, 255, 255, 0.12);
}

.tick:nth-child(6) {
  background: rgba(232, 93, 59, 0.55);
  width: 2px;
}

.center-mark {
  position: absolute;
  left: 50%;
  top: 0.45rem;
  bottom: 2rem;
  width: 2px;
  transform: translateX(-50%);
  background: rgba(232, 93, 59, 0.85);
  border-radius: 2px;
}

.needle {
  position: absolute;
  top: 0.35rem;
  bottom: 2rem;
  width: 3px;
  margin-left: -1.5px;
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.35);
  transition: left 0.08s linear, background 0.2s ease;
}

.needle.live {
  background: #f0c14a;
  box-shadow: 0 0 10px rgba(240, 193, 74, 0.55);
}

.meter[data-tone='ok'] .needle.live {
  background: #5ecf9a;
  box-shadow: 0 0 12px rgba(94, 207, 154, 0.55);
}

.meter[data-tone='flat'] .needle.live,
.meter[data-tone='sharp'] .needle.live {
  background: #f0c14a;
}

.meter-readout {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0.35rem;
  display: flex;
  justify-content: center;
  align-items: baseline;
  gap: 0.55rem;
  color: rgba(255, 255, 255, 0.88);
  font-size: 0.72rem;
}

.meter-readout strong {
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.cents {
  font-variant-numeric: tabular-nums;
  color: #f0c14a;
  font-weight: 700;
}

.perm {
  position: absolute;
  inset: 0.65rem 0.55rem auto;
  display: flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.45rem 0.55rem;
  border-radius: 8px;
  background: rgba(232, 93, 59, 0.92);
  color: #fff;
  font-size: 0.68rem;
  line-height: 1.35;
  z-index: 2;
}

.perm p {
  margin: 0;
  flex: 1;
}

.perm-btn {
  flex-shrink: 0;
  padding: 0.28rem 0.55rem;
  border-radius: 6px;
  background: #fff;
  color: var(--accent-deep);
  font-size: 0.68rem;
  font-weight: 700;
  min-height: 1.7rem;
}

.stage {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 16.5rem;
  margin: 0.45rem -0.35rem 0.35rem;
  padding: 0.55rem 0.35rem 0.85rem;
  border-radius: 14px;
  background:
    radial-gradient(70% 60% at 50% 45%, rgba(90, 60, 28, 0.35), transparent 70%),
    linear-gradient(180deg, #1a1612 0%, #0c0b0a 100%);
  border: 1px solid rgba(255, 255, 255, 0.06);
}

.speech {
  position: relative;
  z-index: 2;
  margin: 0 0 0.35rem;
  max-width: 15rem;
  padding: 0.42rem 0.8rem 0.48rem;
  border-radius: 10px;
  background: #f0c14a;
  color: #1a1408;
  text-align: center;
  box-shadow: 0 8px 22px rgba(240, 193, 74, 0.28);
  line-height: 1.3;
}

.speech strong {
  display: block;
  font-size: 0.88rem;
  font-weight: 800;
}

.speech span {
  display: block;
  margin-top: 0.1rem;
  font-size: 0.6rem;
  font-weight: 600;
  opacity: 0.72;
}

.speech::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: -6px;
  width: 12px;
  height: 12px;
  background: #f0c14a;
  transform: translateX(-50%) rotate(45deg);
  border-radius: 2px;
}

.chromatic-art {
  width: min(70%, 12rem);
  height: 3.2rem;
  display: grid;
  place-items: end center;
  margin: 1.2rem 0 0.35rem;
}

.piano-bars {
  display: flex;
  align-items: flex-end;
  gap: 3px;
  height: 100%;
  width: 100%;
}

.piano-bars i {
  flex: 1;
  height: 100%;
  border-radius: 3px 3px 0 0;
  background: rgba(245, 240, 230, 0.88);
}

.piano-bars i.black {
  flex: 0.55;
  height: 62%;
  background: rgba(245, 240, 230, 0.35);
  margin: 0 -2px;
}

.string-pads {
  position: absolute;
  inset: 2.8rem 0 0.5rem;
  pointer-events: none;
}

.pad {
  pointer-events: auto;
  position: absolute;
  width: 2.55rem;
  height: 2.55rem;
  border-radius: 999px;
  border: 2px solid rgba(255, 255, 255, 0.88);
  background: rgba(10, 10, 10, 0.55);
  display: grid;
  place-items: center;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.4);
  touch-action: manipulation;
}

.pad strong {
  font-size: 0.95rem;
  font-weight: 800;
  color: #fff;
  line-height: 1;
}

.pad.on {
  border-color: #ffd54a;
  background: #f0c14a;
  box-shadow:
    0 0 0 3px rgba(240, 193, 74, 0.35),
    0 0 22px rgba(255, 213, 74, 0.7);
}

.pad.on strong {
  color: #1a1408;
}

/* Guitar 3+3: left D A E ; right G B e */
.stage[data-instrument='guitar'] .pad:nth-child(1) { left: 3%; top: 62%; }
.stage[data-instrument='guitar'] .pad:nth-child(2) { left: 3%; top: 38%; }
.stage[data-instrument='guitar'] .pad:nth-child(3) { left: 3%; top: 14%; }
.stage[data-instrument='guitar'] .pad:nth-child(4) { right: 3%; top: 14%; left: auto; }
.stage[data-instrument='guitar'] .pad:nth-child(5) { right: 3%; top: 38%; left: auto; }
.stage[data-instrument='guitar'] .pad:nth-child(6) { right: 3%; top: 62%; left: auto; }

/* Bass 4-inline: E A D G down the left (pegs on one side) */
.stage[data-instrument='bass'] .pad:nth-child(1) { left: 3%; top: 16%; }
.stage[data-instrument='bass'] .pad:nth-child(2) { left: 3%; top: 34%; }
.stage[data-instrument='bass'] .pad:nth-child(3) { left: 3%; top: 52%; }
.stage[data-instrument='bass'] .pad:nth-child(4) { left: 3%; top: 70%; }

/* Violin pegbox: G D left ; A E right */
.stage[data-instrument='violin'] .pad:nth-child(1) { left: 4%; top: 48%; }
.stage[data-instrument='violin'] .pad:nth-child(2) { left: 4%; top: 24%; }
.stage[data-instrument='violin'] .pad:nth-child(3) { right: 4%; top: 24%; left: auto; }
.stage[data-instrument='violin'] .pad:nth-child(4) { right: 4%; top: 48%; left: auto; }

/* Piano chromatic fallback */
.stage[data-instrument='piano'] .pad:nth-child(1) { left: 12%; top: 42%; }
.stage[data-instrument='piano'] .pad:nth-child(2) { left: 34%; top: 28%; }
.stage[data-instrument='piano'] .pad:nth-child(3) { right: 34%; top: 28%; left: auto; }
.stage[data-instrument='piano'] .pad:nth-child(4) { right: 12%; top: 42%; left: auto; }

.actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  margin-top: 0.15rem;
}

.ref,
.listen {
  padding: 0.38rem 0.9rem;
  min-height: 2rem;
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 700;
}

.ref {
  border: 1.5px solid #f0c14a;
  background: transparent;
  color: #f0c14a;
}

.listen {
  border: 1.5px solid rgba(255, 255, 255, 0.35);
  background: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.85);
}

.live-tag {
  font-size: 0.72rem;
  font-weight: 700;
  color: #f0c14a;
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
  background: rgba(240, 193, 74, 0.14);
  border: 1px solid rgba(240, 193, 74, 0.35);
}

.hint {
  margin: 0.55rem 0 0;
  text-align: center;
  font-size: 0.68rem;
  color: rgba(255, 255, 255, 0.42);
}

@keyframes sheet-up {
  from {
    transform: translateY(12%);
    opacity: 0.6;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

@media (max-width: 720px) {
  .tuner-root.is-page .panel {
    max-width: none;
    width: 100%;
    border-radius: 14px;
    max-height: none;
  }

  .panel {
    max-width: none;
    width: 100%;
    border-radius: 14px 14px 0 0;
    max-height: min(94vh, 100dvh);
  }

  .head {
    padding: 0.65rem 0.85rem 0.4rem;
  }

  h2 {
    font-size: 1.1rem;
  }

  .tuner-body {
    padding: 0 0.85rem calc(0.85rem + env(safe-area-inset-bottom, 0px));
  }

  .meter {
    height: 5.6rem;
  }

  .stage {
    min-height: 15.5rem;
    margin: 0.35rem -0.15rem 0.25rem;
  }

  .pad {
    width: 2.35rem;
    height: 2.35rem;
  }

  .pad strong {
    font-size: 0.86rem;
  }
}

@media (min-width: 721px) {
  .tuner-root:not(.is-page) {
    place-items: center;
    padding: 1.5rem;
  }

  .tuner-root:not(.is-page) .panel {
    width: min(100%, 26rem);
    max-height: min(86vh, 680px);
    border-radius: 16px;
    border-bottom: 1px solid var(--line);
    align-self: center;
    animation: pop 0.22s ease both;
  }

  @keyframes pop {
    from {
      transform: translateY(8px) scale(0.98);
      opacity: 0;
    }
    to {
      transform: none;
      opacity: 1;
    }
  }
}
</style>
