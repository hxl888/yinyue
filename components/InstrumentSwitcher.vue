<script setup lang="ts">
import { INSTRUMENTS } from '~/utils/samples'

const props = defineProps<{ current: string }>()

const index = computed(() => INSTRUMENTS.findIndex((i) => i.id === props.current))
const prev = computed(() => INSTRUMENTS[(index.value - 1 + INSTRUMENTS.length) % INSTRUMENTS.length])
const next = computed(() => INSTRUMENTS[(index.value + 1) % INSTRUMENTS.length])
</script>

<template>
  <nav class="switcher" aria-label="切换乐器">
    <NuxtLink :to="prev.path" class="side">← {{ prev.short }}</NuxtLink>
    <div class="dots" role="tablist" aria-label="乐器进度">
      <NuxtLink
        v-for="item in INSTRUMENTS"
        :key="item.id"
        :to="item.path"
        class="dot"
        :class="{ on: item.id === current }"
        :aria-label="item.short"
        :aria-current="item.id === current ? 'page' : undefined"
      />
    </div>
    <NuxtLink :to="next.path" class="side end">{{ next.short }} →</NuxtLink>
  </nav>
</template>

<style scoped>
.switcher {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 0.6rem;
  align-items: center;
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 1px solid var(--line);
}

.side {
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--ink-soft);
  min-height: var(--tap);
  display: inline-flex;
  align-items: center;
}

.side.end {
  justify-content: flex-end;
}

.side:hover {
  color: var(--teal);
}

.dots {
  display: flex;
  gap: 0.35rem;
  align-items: center;
}

.dot {
  width: 1.55rem;
  height: 1.55rem;
  min-height: 0;
  padding: 0;
  display: grid;
  place-items: center;
  background: transparent;
}

.dot::before {
  content: '';
  width: 0.45rem;
  height: 0.45rem;
  border-radius: 50%;
  background: rgba(20, 32, 24, 0.18);
  transition: transform 0.15s ease, background 0.15s ease;
}

.dot.on::before {
  background: var(--accent);
  transform: scale(1.35);
}

.dot:hover:not(.on)::before {
  background: rgba(20, 32, 24, 0.35);
}

@media (max-width: 520px) {
  .side {
    font-size: 0.8rem;
  }
}
</style>
