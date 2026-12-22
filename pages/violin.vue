<script setup lang="ts">
useSeoMeta({
  title: '在线小提琴 · Yinyue',
  description: '小提琴弓弦采样，按住延音、松开收弓。支持键盘快捷演奏。',
  ogTitle: '在线小提琴 · Yinyue',
  ogDescription: '在线小提琴，真实弓弦采样。',
})
</script>

<template>
  <InstrumentShell
    instrument="violin"
    title="小提琴"
    english="Violin"
    summary="曲目下拉用小提琴播经典旋律。按住运弓；技巧见弹框。"
  >
    <ViolinBoard />
  </InstrumentShell>
</template>
