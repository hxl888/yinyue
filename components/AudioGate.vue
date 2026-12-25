<script setup lang="ts">
import { useAudio } from '~/composables/useAudio'

const props = defineProps<{
  instrument?: 'piano' | 'guitar' | 'bass' | 'violin' | 'suona' | 'drums'
}>()

const { started, loading, error, start, loaded } = useAudio()

const unlocking = ref(false)
const autoLoading = ref(false)

const labels: Record<string, string> = {
  piano: '钢琴',
  drums: '架子鼓',
  guitar: '吉他',
  bass: '贝斯',
  violin: '小提琴',
  suona: '唢呐',
}

const instrumentReady = computed(() => {
  if (!props.instrument) return started.value
  return !!loaded.value[props.instrument]
})

const showUnlockGate = computed(() => !started.value)
const showLoading = computed(
  () => started.value && !instrumentReady.value && (loading.value || autoLoading.value || unlocking.value),
)

const currentLabel = computed(() => (props.instrument ? labels[props.instrument] : '乐器'))

async function unlock() {
  unlocking.value = true
  try {
    await start(props.instrument)
  } finally {
    unlocking.value = false
  }
}

async function ensureCurrent() {
  if (!started.value || !props.instrument || instrumentReady.value) return
  // 已失败时等用户点「重试」，避免 watch 与 unlock 并发把采样打挂
  if (error.value || loading.value || unlocking.value) return
  autoLoading.value = true
  try {
    await start(props.instrument)
  } finally {
    autoLoading.value = false
  }
}

watch(
  () => [started.value, props.instrument, instrumentReady.value, error.value] as const,
  () => {
    void ensureCurrent()
  },
  { immediate: true },
)
</script>

<template>
  <div v-if="showUnlockGate" class="gate">
    <div class="card">
      <template v-if="loading || unlocking">
        <p class="eyebrow">加载中</p>
        <h2>正在加载{{ currentLabel }}</h2>
        <p class="desc">首次加载采样大约几秒，就绪后即可演奏。</p>
      </template>
      <template v-else>
        <p class="eyebrow">准备就绪</p>
        <h2>点一下，开始弹{{ currentLabel }}</h2>
        <p class="desc">
          <span class="desc-full">浏览器需要一次点击才能出声。只点这一次，之后换乐器会自动加载。</span>
          <span class="desc-short">点一次出声，之后换乐器自动加载</span>
        </p>
      </template>
      <button class="cta" type="button" :disabled="loading || unlocking" @click="unlock">
        <span v-if="loading || unlocking" class="loading-label">
          <span class="spinner" aria-hidden="true" />
          请稍候…
        </span>
        <span v-else>开始演奏</span>
      </button>
      <p v-if="error" class="err" role="alert">{{ error }}</p>
    </div>
  </div>

  <div v-else-if="showLoading || !instrumentReady" class="gate">
    <div class="card quiet">
      <p class="eyebrow">切换中</p>
      <h2>正在加载{{ currentLabel }}</h2>
      <p class="desc">音频已开启，稍等采样就绪即可继续。</p>
      <div class="loading-label dark">
        <span class="spinner dark" aria-hidden="true" />
        请稍候
      </div>
      <p v-if="error" class="err" role="alert">{{ error }}</p>
      <button v-if="error" class="cta" type="button" @click="unlock">重试</button>
    </div>
  </div>

  <slot v-else />
</template>

<style scoped>
.gate {
  display: grid;
  place-items: center;
  min-height: 48vh;
  padding: 1.5rem 0;
  animation: rise 0.6s ease both;
}

.card {
  width: min(100%, 420px);
  padding: 1.6rem 1.5rem;
  border-radius: var(--radius);
  background: var(--panel);
  border: 1px solid var(--line);
  box-shadow: var(--shadow);
  text-align: center;
}

.card.quiet {
  box-shadow: none;
}

.eyebrow {
  margin: 0 0 0.4rem;
  font-size: 0.72rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--teal);
}

h2 {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(1.45rem, 4vw, 1.75rem);
}

.desc {
  margin: 0.7rem 0 1.25rem;
  color: var(--ink-soft);
  line-height: 1.6;
  font-size: 0.92rem;
}

.desc-short {
  display: none;
}

.cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 10rem;
  min-height: var(--tap);
  padding: 0.8rem 1.35rem;
  border-radius: 999px;
  background: var(--ink);
  color: #f7faf8;
  font-weight: 600;
  transition: transform 0.2s ease, background 0.2s ease;
}

.cta:hover:not(:disabled) {
  transform: translateY(-1px);
  background: var(--accent-deep);
}

.cta:disabled {
  opacity: 0.7;
  cursor: wait;
}

.hint {
  margin: 0.75rem 0 0;
  color: var(--muted);
  font-size: 0.8rem;
}

.err {
  margin: 0.9rem 0 0;
  color: var(--accent-deep);
  font-size: 0.9rem;
}

.loading-label {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
}

.loading-label.dark {
  color: var(--ink-soft);
  font-weight: 600;
}

.spinner {
  width: 0.9rem;
  height: 0.9rem;
  border-radius: 50%;
  border: 2px solid rgba(247, 250, 248, 0.25);
  border-top-color: #f7faf8;
  animation: spin 0.7s linear infinite;
}

.spinner.dark {
  border-color: rgba(20, 32, 24, 0.15);
  border-top-color: var(--ink);
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* H5 覆盖必须写在基础样式之后，否则会被桌面规则盖掉 */
@media (max-width: 720px) {
  .gate {
    min-height: auto;
    padding: 0.4rem 0 0.65rem;
    place-items: stretch center;
  }

  .card {
    width: 100%;
    padding: 0.7rem 0.75rem 0.8rem;
    border-radius: 12px;
  }

  .eyebrow {
    margin: 0 0 0.25rem;
    font-size: 0.65rem;
    letter-spacing: 0.12em;
  }

  h2 {
    font-size: 1rem !important;
    line-height: 1.3;
  }

  .desc-full {
    display: none;
  }

  .desc-short {
    display: inline;
  }

  .desc {
    margin: 0.3rem 0 0.65rem !important;
    font-size: 0.7rem !important;
    line-height: 1.35;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .cta {
    min-width: 7.2rem !important;
    width: auto !important;
    max-width: 100%;
    min-height: 2.05rem !important;
    padding: 0.38rem 1.1rem !important;
    font-size: 0.8rem !important;
  }

  .hint,
  .err {
    font-size: 0.7rem;
  }

  .loading-label.dark {
    font-size: 0.78rem;
  }

  .spinner {
    width: 0.75rem;
    height: 0.75rem;
  }
}
</style>

<style>
/* 非 scoped：配合 html.is-h5，避免只靠媒体查询时手机 WebView 漏网 */
html.is-h5 .gate .card {
  width: 100%;
  padding: 0.7rem 0.75rem 0.8rem;
  border-radius: 12px;
}

html.is-h5 .gate h2 {
  font-size: 1rem;
  line-height: 1.3;
}

html.is-h5 .gate .desc-full {
  display: none;
}

html.is-h5 .gate .desc-short {
  display: inline;
}

html.is-h5 .gate .desc {
  margin: 0.3rem 0 0.65rem;
  font-size: 0.7rem;
  line-height: 1.35;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

html.is-h5 .gate .cta {
  min-width: 7.2rem;
  width: auto;
  min-height: 2.05rem;
  padding: 0.38rem 1.1rem;
  font-size: 0.8rem;
}
</style>
