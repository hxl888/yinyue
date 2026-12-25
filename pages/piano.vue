<script setup lang="ts">
usePageSeo({
  title: '在线钢琴 · Yinyue',
  description: '免费在线三角钢琴，真实多样本采样。支持鼠标点按与电脑键盘演奏，无需安装。',
  ogTitle: '在线钢琴 · Yinyue',
  ogDescription: '真实采样在线钢琴，打开即弹。',
  path: '/piano',
  breadcrumbs: [
    { name: '首页', path: '/' },
    { name: '三角钢琴', path: '/piano' },
  ],
})
</script>

<template>
  <InstrumentShell
    instrument="piano"
    title="三角钢琴"
    english="Grand Piano"
    summary="曲目都是一听就认的经典（上海滩、月亮代表我的心等），用钢琴播放。技巧见弹框。"
  >
    <PianoKeyboard />
  </InstrumentShell>
</template>
