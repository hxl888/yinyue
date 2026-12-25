<script setup lang="ts">
usePageSeo({
  title: '在线唢呐 · Yinyue',
  description: '唢呐吹奏采样，按住出声、松开收气。适合民乐旋律与喜庆曲调练习。',
  ogTitle: '在线唢呐 · Yinyue',
  ogDescription: '在线唢呐，按住吹奏。',
  path: '/suona',
  breadcrumbs: [
    { name: '首页', path: '/' },
    { name: '唢呐', path: '/suona' },
  ],
})
</script>

<template>
  <InstrumentShell
    instrument="suona"
    title="唢呐"
    english="Suona"
    summary="曲目下拉用唢呐播经典旋律。按住吹奏；技巧见弹框。"
  >
    <SuonaBoard />
  </InstrumentShell>
</template>
