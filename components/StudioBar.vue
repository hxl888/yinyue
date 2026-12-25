<script setup lang="ts">
import { useAudio } from '~/composables/useAudio'

const {
  masterVolume,
  setMasterVolume,
  bpm,
  setBpm,
  metroOn,
  toggleMetronome,
  started,
  recording,
  startRecording,
  stopRecording,
  downloadRecording,
} = useAudio()
const { show } = useToast()

const volumePct = computed({
  get: () => Math.round(masterVolume.value * 100),
  set: (v: number) => setMasterVolume(v / 100),
})

const recBusy = ref(false)
const open = ref(true)

onMounted(() => {
  if (window.matchMedia('(max-width: 640px)').matches) open.value = false
})

async function toggleRecord() {
  if (recBusy.value) return
  recBusy.value = true
  try {
    if (recording.value) {
      const blob = await stopRecording()
      if (blob && blob.size > 0) {
        downloadRecording(blob)
        show('录音已下载')
      } else {
        show('没有录到声音，再试一次')
      }
    } else {
      await startRecording()
      show('开始录音…弹完再点停止')
      if (window.matchMedia('(max-width: 640px)').matches) open.value = true
    }
  } finally {
    recBusy.value = false
  }
}
</script>

<template>
  <div v-if="started" class="bar" role="toolbar" aria-label="工作室控制">
    <button type="button" class="toggle" :aria-expanded="open" @click="open = !open">
      <span class="toggle-left">
        工作室
        <em v-if="recording" class="live">录音中</em>
        <em v-else-if="metroOn">节拍 {{ bpm }}</em>
      </span>
      <span>{{ open ? '收起' : '展开' }}</span>
    </button>

    <div v-show="open" class="body">
      <label class="ctrl">
        <span>音量</span>
        <input v-model.number="volumePct" type="range" min="0" max="100" step="1" />
        <em>{{ volumePct === 0 ? '静音' : `${volumePct}%` }}</em>
      </label>

      <label class="ctrl">
        <span>BPM</span>
        <input
          :value="bpm"
          type="range"
          min="60"
          max="180"
          step="1"
          @input="setBpm(Number(($event.target as HTMLInputElement).value))"
        />
        <em>{{ bpm }}</em>
      </label>

      <button type="button" class="metro" :class="{ on: metroOn }" @click="toggleMetronome">
        {{ metroOn ? '节拍器开' : '节拍器' }}
      </button>

      <button
        type="button"
        class="rec"
        :class="{ on: recording }"
        :disabled="recBusy"
        :title="recording ? '停止并下载录音' : '录制当前演奏'"
        @click="toggleRecord"
      >
        <span class="dot" aria-hidden="true" />
        <span class="rec-short">{{ recording ? '停止' : '录音' }}</span>
        <span class="rec-full">{{ recording ? '停止并下载' : '录音' }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.bar {
  margin: 0 0 0.55rem;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.55);
  border: 1px solid var(--line);
  overflow: hidden;
}

.toggle {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.45rem 0.75rem;
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--ink-soft);
  min-height: 2.25rem;
}

.toggle-left {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.toggle-left em {
  font-style: normal;
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.15rem 0.45rem;
  border-radius: 999px;
  background: rgba(20, 32, 24, 0.08);
  color: var(--ink-soft);
}

.toggle-left em.live {
  background: rgba(196, 71, 42, 0.15);
  color: var(--accent-deep);
}

.toggle > span:last-child {
  font-weight: 600;
  color: var(--muted);
  font-size: 0.78rem;
}

.body {
  display: flex;
  flex-wrap: nowrap;
  gap: 0.3rem 0.4rem;
  align-items: center;
  padding: 0 0.55rem 0.45rem;
  border-top: 1px solid var(--line);
  padding-top: 0.4rem;
  min-width: 0;
}

.ctrl {
  display: inline-flex;
  align-items: center;
  gap: 0.22rem;
  font-size: 0.7rem;
  color: var(--ink-soft);
  flex: 1 1 0;
  min-width: 0;
}

.ctrl span {
  flex-shrink: 0;
}

.ctrl em {
  font-style: normal;
  min-width: 1.6rem;
  font-variant-numeric: tabular-nums;
  color: var(--ink);
  font-weight: 600;
  font-size: 0.7rem;
  flex-shrink: 0;
}

.ctrl input[type='range'] {
  flex: 1 1 auto;
  width: 100%;
  min-width: 2.5rem;
  max-width: 4.5rem;
  accent-color: var(--teal);
}

.metro,
.rec {
  flex-shrink: 0;
  padding: 0.22rem 0.48rem;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--panel-solid);
  font-size: 0.7rem;
  font-weight: 600;
  min-height: 1.75rem;
  white-space: nowrap;
}

.metro.on {
  background: var(--teal);
  border-color: transparent;
  color: #f4faf7;
}

.rec {
  display: inline-flex;
  align-items: center;
  gap: 0.28rem;
}

.rec-full {
  display: none;
}

.rec .dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: #c4472a;
}

.rec.on {
  background: #c4472a;
  border-color: transparent;
  color: #fff8f5;
}

.rec.on .dot {
  background: #fff;
  animation: rec-pulse 1s ease-in-out infinite;
}

@keyframes rec-pulse {
  0%,
  100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.45;
    transform: scale(0.85);
  }
}

@media (min-width: 720px) {
  .bar {
    margin: 0 0 0.75rem;
    border-radius: 14px;
  }

  .toggle {
    display: none;
  }

  .body {
    border-top: none;
    padding: 0.65rem 0.9rem;
    gap: 0.55rem 0.75rem;
  }

  .ctrl {
    flex: 0 1 auto;
    font-size: 0.82rem;
    gap: 0.4rem;
  }

  .ctrl input[type='range'] {
    width: 96px;
    max-width: 96px;
  }

  .ctrl em {
    min-width: 2.3rem;
    font-size: 0.82rem;
  }

  .metro,
  .rec {
    padding: 0.4rem 0.8rem;
    font-size: 0.82rem;
    min-height: 2.15rem;
  }

  .rec {
    margin-left: auto;
  }

  .rec-short {
    display: none;
  }

  .rec-full {
    display: inline;
  }
}
</style>
