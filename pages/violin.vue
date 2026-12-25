<script setup lang="ts">
usePageSeo({
  title: '在线小提琴 · Yinyue',
  description: '小提琴弓弦采样，按住延音、松开收弓。支持键盘快捷演奏。',
  ogTitle: '在线小提琴 · Yinyue',
  ogDescription: '在线小提琴，真实弓弦采样。',
  path: '/violin',
  breadcrumbs: [
    { name: '首页', path: '/' },
    { name: '小提琴', path: '/violin' },
  ],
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
