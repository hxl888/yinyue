<script setup lang="ts">
const props = defineProps<{ instrument: string }>()

const visible = ref(false)
const openTips = inject<(() => void) | undefined>('openInstrumentTips', undefined)

const copy: Record<string, string> = {
  piano: '曲目听旋律；页内点白键，或打开琴键。',
  drums: '曲目每首鼓点风格不同；或直接点鼓面自己打。',
  guitar: '上方曲目听旋律；下方「和弦进行」练扫弦。',
  bass: '曲目听旋律；页内点空弦，或打开指板练短句。',
  violin: '曲目选歌；页内按住空弦运弓，或打开指板。',
  suona: '曲目可听百鸟朝凤；页内指孔按住吹，或打开全部指孔。',
}

function storageKey(id: string) {
  return `yinyue-hint-${id}`
}

function refresh() {
  try {
    visible.value = localStorage.getItem(storageKey(props.instrument)) !== '1'
  } catch {
    visible.value = true
  }
}

onMounted(refresh)
watch(() => props.instrument, refresh)

function dismiss() {
  visible.value = false
  try {
    localStorage.setItem(storageKey(props.instrument), '1')
  } catch {
    /* ignore */
  }
}

function openMoreTips() {
  dismiss()
  openTips?.()
}
</script>

<template>
  <div v-if="visible" class="hint" role="status">
    <p><strong>上手提示</strong> · {{ copy[instrument] || '点一下控件即可发声。' }}</p>
    <div class="actions">
      <button v-if="openTips" type="button" class="ghost" @click="openMoreTips">更多技巧</button>
      <button type="button" @click="dismiss">知道了</button>
    </div>
  </div>
</template>

<style scoped>
.hint {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem 0.55rem;
  align-items: center;
  justify-content: space-between;
  margin: 0 0 0.55rem;
  padding: 0.5rem 0.7rem;
  border-radius: 12px;
  background: rgba(47, 107, 92, 0.1);
  border: 1px solid rgba(47, 107, 92, 0.18);
  animation: rise 0.45s ease both;
}

.hint p {
  margin: 0;
  flex: 1 1 10rem;
  font-size: 0.8rem;
  color: var(--ink-soft);
  line-height: 1.4;
}

.hint strong {
  color: var(--teal);
}

.actions {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  flex-shrink: 0;
}

.hint button {
  padding: 0.28rem 0.65rem;
  border-radius: 999px;
  background: var(--ink);
  color: #f7faf8;
  font-size: 0.76rem;
  font-weight: 600;
  min-height: 1.85rem;
}

.hint button.ghost {
  background: transparent;
  color: var(--teal);
  border: 1px solid rgba(47, 107, 92, 0.35);
}
</style>
