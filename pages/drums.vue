<script setup lang="ts">
usePageSeo({
  title: '在线架子鼓 · Yinyue',
  description: '网页架子鼓：底鼓、军鼓、踩镲与通鼓。原声 / 电子两套 kit，键盘与触控都能打。',
  ogTitle: '在线架子鼓 · Yinyue',
  ogDescription: '在线架子鼓，点触即响。',
  path: '/drums',
  breadcrumbs: [
    { name: '首页', path: '/' },
    { name: '架子鼓', path: '/drums' },
  ],
})
</script>

<template>
  <InstrumentShell
    instrument="drums"
    title="架子鼓"
    english="Drum Kit"
    summary="曲目每首独立律动（非同一摇滚）；鼓机可编排。键位见「使用技巧」。"
  >
    <DrumKit />
  </InstrumentShell>
</template>
