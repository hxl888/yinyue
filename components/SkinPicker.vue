<script setup lang="ts">
import { useSkin } from '~/composables/useSkin'
import type { SkinId } from '~/utils/skins'

const { skins, skinId, setSkin, init } = useSkin()
const open = ref(false)
const rootRef = ref<HTMLElement | null>(null)

onMounted(init)

function toggle() {
  open.value = !open.value
}

function pick(id: SkinId) {
  setSkin(id)
  open.value = false
}

function onDoc(e: PointerEvent) {
  if (!open.value) return
  const t = e.target
  if (t instanceof Node && rootRef.value?.contains(t)) return
  open.value = false
}

onMounted(() => window.addEventListener('pointerdown', onDoc, true))
onBeforeUnmount(() => window.removeEventListener('pointerdown', onDoc, true))
</script>

<template>
  <div ref="rootRef" class="skin" :class="{ open }">
    <button
      type="button"
      class="btn"
      :aria-expanded="open"
      aria-haspopup="true"
      title="音乐换肤"
      @click="toggle"
    >
      <span class="dot" aria-hidden="true" />
      <span class="txt">换肤</span>
    </button>

    <div v-if="open" class="panel" role="listbox" aria-label="皮肤">
      <p class="head">音乐换肤</p>
      <button
        v-for="s in skins"
        :key="s.id"
        type="button"
        role="option"
        class="opt"
        :class="{ on: s.id === skinId }"
        :aria-selected="s.id === skinId"
        @click="pick(s.id)"
      >
        <span
          class="swatch"
          :style="{ background: `linear-gradient(135deg, ${s.swatch[0]}, ${s.swatch[1]})` }"
          aria-hidden="true"
        />
        <span class="meta">
          <strong>{{ s.name }}</strong>
          <em>{{ s.tip }}</em>
        </span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.skin {
  position: relative;
  flex-shrink: 0;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  min-height: 2rem;
  padding: 0.25rem 0.6rem;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--panel-solid);
  color: var(--ink-soft);
  font-size: 0.74rem;
  font-weight: 700;
}

.btn:hover {
  border-color: color-mix(in srgb, var(--teal) 40%, var(--line));
}

.dot {
  width: 0.7rem;
  height: 0.7rem;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--accent), var(--teal));
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.35);
}

.panel {
  position: absolute;
  right: 0;
  top: calc(100% + 0.4rem);
  z-index: 50;
  width: min(16.5rem, calc(100vw - 1.5rem));
  padding: 0.4rem;
  border-radius: 14px;
  background: var(--panel-solid);
  border: 1px solid var(--line);
  box-shadow: var(--shadow);
  animation: rise 0.16s ease both;
}

.head {
  margin: 0;
  padding: 0.3rem 0.55rem 0.45rem;
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--muted);
  border-bottom: 1px solid var(--line);
  margin-bottom: 0.25rem;
}

.opt {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.5rem 0.55rem;
  border-radius: 10px;
  text-align: left;
}

.opt:hover {
  background: color-mix(in srgb, var(--teal) 10%, transparent);
}

.opt.on {
  background: color-mix(in srgb, var(--teal) 16%, transparent);
}

.swatch {
  flex-shrink: 0;
  width: 1.35rem;
  height: 1.35rem;
  border-radius: 999px;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.35);
}

.meta {
  display: grid;
  gap: 0.05rem;
  min-width: 0;
}

.meta strong {
  font-size: 0.84rem;
  font-weight: 700;
  color: var(--ink);
}

.meta em {
  font-style: normal;
  font-size: 0.7rem;
  color: var(--muted);
}

@media (max-width: 520px) {
  .txt {
    display: none;
  }

  .btn {
    min-width: 2rem;
    justify-content: center;
    padding: 0.25rem;
  }
}
</style>
