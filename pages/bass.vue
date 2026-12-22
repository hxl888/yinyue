<script setup lang="ts">
useSeoMeta({
  title: '在线电贝斯 · Yinyue',
  description: '电贝斯采样指板，四弦标准调弦。适合练习低音线与节奏型。',
  ogTitle: '在线电贝斯 · Yinyue',
  ogDescription: '电贝斯在线弹奏，真实采样。',
})
</script>

<template>
  <InstrumentShell
    instrument="bass"
    title="电贝斯"
    english="Electric Bass"
    summary="曲目下拉可用贝斯播经典旋律；也有短句练习。技巧见弹框。"
  >
    <BassFretboard />
  </InstrumentShell>
</template>
