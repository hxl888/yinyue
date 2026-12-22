<script setup lang="ts">
import { SONGS, type Song } from '~/utils/songs'
import { expressMelody } from '~/utils/songExpress'
import { arrangeForInstrument } from '~/utils/songArrange'
import type { InstrumentId } from '~/utils/samples'

const props = defineProps<{
  instrument: InstrumentId
}>()

const { hitDrum, releaseAll, playDemoMelody, stopDemoSynth } = useAudio()

const selectedId = ref(SONGS[0]?.id ?? '')
const playing = ref(false)
const open = ref(false)
const triggerRef = ref<HTMLButtonElement | null>(null)
const menuRef = ref<HTMLElement | null>(null)
const menuStyle = ref<Record<string, string>>({})
let playToken = 0

const selected = computed(() => SONGS.find((s) => s.id === selectedId.value))

function stop() {
  playToken++
  playing.value = false
  stopDemoSynth()
  if (props.instrument !== 'drums') {
    releaseAll(props.instrument)
  }
}

/** Wait until performance clock target — corrects setTimeout drift. */
function sleepUntil(deadlineMs: number, token: number) {
  return new Promise<void>((resolve) => {
    const tick = () => {
      if (token !== playToken) {
        resolve()
        return
      }
      const left = deadlineMs - performance.now()
      if (left <= 4) {
        resolve()
        return
      }
      window.setTimeout(tick, Math.min(left, 50))
    }
    tick()
  })
}

async function playSong(song: Song) {
  const token = ++playToken
  playing.value = true
  const raw = arrangeForInstrument(song, props.instrument)
  const melody = expressMelody(raw, props.instrument)

  try {
    if (props.instrument === 'drums') {
      const wall0 = performance.now()
      let acc = 0
      for (const ev of melody) {
        if (token !== playToken) return
        const abs = noteHeight(ev.note)
        const vel = ev.vel
        if (abs <= 36) hitDrum('kick', vel)
        else if (abs <= 43) hitDrum('snare', vel * 0.95)
        else if (abs <= 48) hitDrum('tom1', vel * 0.9)
        else if (abs <= 52) hitDrum('tom2', vel * 0.88)
        else if (abs <= 55) hitDrum('tom3', vel * 0.86)
        else if (abs <= 60) hitDrum('hihat', vel * 0.75)
        else if (abs <= 64) hitDrum('ride', vel * 0.7)
        else hitDrum('crash', vel * 0.65)
        acc += ev.gap
        await sleepUntil(wall0 + acc * 1000, token)
      }
      return
    }

    // Piano / guitar / bass / violin: real samples, one scheduled pass
    const color = props.instrument as 'piano' | 'guitar' | 'bass' | 'violin'
    const total = await playDemoMelody(melody, color)
    if (token !== playToken) {
      stopDemoSynth()
      return
    }
    await sleepUntil(performance.now() + total * 1000 + 150, token)
  } finally {
    if (token === playToken) playing.value = false
  }
}

function noteHeight(note: string): number {
  const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
  const match = note.match(/^([A-G]#?)(-?\d+)$/)
  if (!match) return 48
  const idx = names.indexOf(match[1])
  if (idx < 0) return 48
  return Number(match[2]) * 12 + idx
}

async function togglePlay() {
  if (playing.value) {
    stop()
    return
  }
  open.value = false
  const song = selected.value
  if (!song) return
  await playSong(song)
}

function placeMenu() {
  const el = triggerRef.value
  if (!el) return
  const r = el.getBoundingClientRect()
  const gap = 8
  const maxH = Math.min(window.innerHeight * 0.52, 340)
  const spaceBelow = window.innerHeight - r.bottom - gap
  const openUp = spaceBelow < 180 && r.top > spaceBelow
  const width = Math.min(Math.max(r.width, 240), window.innerWidth - 24)
  const left = Math.min(Math.max(12, r.left), window.innerWidth - width - 12)

  menuStyle.value = openUp
    ? {
        left: `${left}px`,
        width: `${width}px`,
        bottom: `${window.innerHeight - r.top + gap}px`,
        top: 'auto',
        maxHeight: `${Math.min(maxH, r.top - gap - 12)}px`,
      }
    : {
        left: `${left}px`,
        width: `${width}px`,
        top: `${r.bottom + gap}px`,
        bottom: 'auto',
        maxHeight: `${Math.min(maxH, spaceBelow - 12)}px`,
      }
}

function toggleOpen() {
  if (playing.value) return
  if (open.value) {
    open.value = false
    return
  }
  placeMenu()
  open.value = true
}

function pickSong(id: string) {
  if (playing.value) return
  selectedId.value = id
  open.value = false
}

function onDocPointer(e: PointerEvent) {
  if (!open.value) return
  const t = e.target
  if (!(t instanceof Node)) return
  if (triggerRef.value?.contains(t) || menuRef.value?.contains(t)) return
  open.value = false
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') open.value = false
}

function onResize() {
  if (open.value) placeMenu()
}

onMounted(() => {
  window.addEventListener('pointerdown', onDocPointer, true)
  window.addEventListener('keydown', onKey)
  window.addEventListener('resize', onResize)
  window.addEventListener('scroll', onResize, true)
})

onBeforeUnmount(() => {
  stop()
  window.removeEventListener('pointerdown', onDocPointer, true)
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('resize', onResize)
  window.removeEventListener('scroll', onResize, true)
})

watch(
  () => props.instrument,
  () => {
    stop()
    open.value = false
  },
)
</script>

<template>
  <div class="song-bar" :class="{ playing, open }" role="group" aria-label="曲目示范">
    <div class="row">
      <span class="label">曲目</span>

      <div class="combo">
        <button
          ref="triggerRef"
          type="button"
          class="trigger"
          :disabled="playing"
          :aria-expanded="open"
          aria-haspopup="listbox"
          @click="toggleOpen"
        >
          <span class="trigger-main">
            <span class="title-line">
              <strong>{{ selected?.name || '选择曲目' }}</strong>
              <span v-if="selected?.key" class="key-chip">{{ selected.key }}</span>
            </span>
            <em v-if="selected?.tip">{{ selected.tip }}</em>
          </span>
          <span class="chev" aria-hidden="true" />
        </button>
      </div>

      <button
        type="button"
        class="play"
        :class="{ on: playing }"
        :disabled="!selected"
        @click="togglePlay"
      >
        {{ playing ? '停止' : '播放' }}
      </button>
    </div>

    <p v-if="playing" class="status" aria-live="polite">
      播放中 ·
      {{
        instrument === 'guitar'
          ? '吉他主旋律'
          : instrument === 'bass'
            ? '贝斯主旋律'
            : instrument === 'violin'
              ? '小提琴主旋律'
              : instrument === 'drums'
                ? '鼓组编配'
                : '钢琴主旋律'
      }}
      · 点停止后再换曲
    </p>

    <Teleport to="body">
      <div
        v-if="open"
        ref="menuRef"
        class="menu"
        role="listbox"
        aria-label="曲目列表"
        :style="menuStyle"
      >
        <p class="menu-head">共 {{ SONGS.length }} 首短高潮 · 真钢琴音色 · 先听小星星对照</p>
        <button
          v-for="s in SONGS"
          :key="s.id"
          type="button"
          role="option"
          class="opt"
          :class="{ on: s.id === selectedId }"
          :aria-selected="s.id === selectedId"
          @click="pickSong(s.id)"
        >
          <span class="opt-left">
            <span class="opt-name">{{ s.name }}</span>
            <span v-if="s.tip" class="opt-tip">{{ s.tip }}</span>
          </span>
          <span class="key-chip">{{ s.key }}</span>
        </button>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.song-bar {
  position: relative;
  margin: 0 0 0.55rem;
  padding: 0.45rem 0.65rem;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.72);
  border: 1px solid var(--line);
}

.row {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: 0.4rem 0.5rem;
}

.label {
  flex-shrink: 0;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--muted);
}

.combo {
  position: relative;
  flex: 1 1 auto;
  min-width: 0;
}

.trigger {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.45rem;
  min-height: 2.15rem;
  padding: 0.28rem 0.65rem 0.28rem 0.7rem;
  border-radius: 999px;
  border: 1.5px solid rgba(20, 32, 24, 0.12);
  background: var(--panel-solid);
  text-align: left;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.trigger:hover:not(:disabled) {
  border-color: rgba(47, 107, 92, 0.4);
}

.trigger:focus-visible {
  outline: 2px solid var(--teal);
  outline-offset: 2px;
}

.song-bar.open .trigger {
  border-color: var(--teal);
  box-shadow: 0 0 0 3px rgba(47, 107, 92, 0.16);
}

.trigger:disabled {
  opacity: 0.72;
  cursor: not-allowed;
}

.trigger-main {
  display: grid;
  gap: 0;
  min-width: 0;
}

.title-line {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  min-width: 0;
}

.trigger-main strong {
  font-size: 0.86rem;
  font-weight: 700;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.trigger-main em {
  display: none;
  font-style: normal;
  font-size: 0.7rem;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.key-chip {
  flex-shrink: 0;
  padding: 0.08rem 0.38rem;
  border-radius: 999px;
  background: rgba(47, 107, 92, 0.12);
  color: var(--teal);
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.chev {
  flex-shrink: 0;
  width: 0.45rem;
  height: 0.45rem;
  border-right: 2px solid var(--ink-soft);
  border-bottom: 2px solid var(--ink-soft);
  transform: rotate(45deg) translateY(-2px);
  transition: transform 0.15s ease;
}

.song-bar.open .chev {
  transform: rotate(225deg) translateY(-1px);
}

.play {
  flex-shrink: 0;
  min-height: 2.15rem;
  min-width: 3.6rem;
  padding: 0.3rem 0.85rem;
  border-radius: 999px;
  background: var(--ink);
  color: #f7faf8;
  font-weight: 700;
  font-size: 0.82rem;
}

.play:hover:not(:disabled) {
  background: #1c2c22;
}

.play.on {
  background: var(--accent);
}

.play.on:hover:not(:disabled) {
  background: var(--accent-deep);
}

.play:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.status {
  margin: 0.4rem 0 0;
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--accent-deep);
}

@media (min-width: 720px) {
  .song-bar {
    margin: 0 0 0.75rem;
    padding: 0.6rem 0.85rem;
    border-radius: 14px;
  }

  .row {
    gap: 0.55rem 0.7rem;
  }

  .label {
    font-size: 0.78rem;
  }

  .trigger {
    min-height: 2.45rem;
    padding: 0.35rem 0.8rem 0.35rem 0.9rem;
  }

  .trigger-main {
    gap: 0.08rem;
  }

  .trigger-main strong {
    font-size: 0.92rem;
  }

  .trigger-main em {
    display: block;
  }

  .play {
    min-height: 2.45rem;
    min-width: 4.2rem;
    padding: 0.4rem 1.05rem;
    font-size: 0.88rem;
  }
}
</style>

<style>
/* Teleported menu — unscoped, follows skin vars */
.menu {
  position: fixed;
  z-index: 90;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 0.45rem;
  border-radius: 16px;
  background: var(--panel-solid);
  border: 1px solid var(--line);
  box-shadow: var(--shadow);
  color: var(--ink);
  -webkit-overflow-scrolling: touch;
  animation: song-menu-in 0.16s ease both;
}

.menu-head {
  margin: 0;
  padding: 0.35rem 0.7rem 0.5rem;
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--muted);
  border-bottom: 1px solid var(--line);
  margin-bottom: 0.3rem;
}

.menu .opt {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
  padding: 0.55rem 0.7rem;
  border-radius: 10px;
  text-align: left;
  color: var(--ink);
  background: transparent;
  border: none;
  cursor: pointer;
  font: inherit;
  transition: background 0.12s ease;
}

.menu .opt:hover {
  background: color-mix(in srgb, var(--teal) 10%, transparent);
}

.menu .opt.on {
  background: color-mix(in srgb, var(--teal) 16%, transparent);
}

.menu .opt-left {
  display: grid;
  gap: 0.12rem;
  min-width: 0;
}

.menu .opt-name {
  font-size: 0.92rem;
  font-weight: 700;
}

.menu .opt.on .opt-name {
  color: var(--teal);
}

.menu .opt-tip {
  font-size: 0.74rem;
  color: var(--muted);
}

.menu .key-chip {
  flex-shrink: 0;
  padding: 0.15rem 0.5rem;
  border-radius: 999px;
  background: color-mix(in srgb, var(--teal) 14%, transparent);
  color: var(--teal);
  font-size: 0.72rem;
  font-weight: 700;
}

@keyframes song-menu-in {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
</style>
