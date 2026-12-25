<script setup lang="ts">
usePageSeo({
  title: '在线木吉他 · Yinyue',
  description: '虚拟木吉他指板，真实拨弦采样。支持品格点按与 Em / Am / C / G / D 一键扫弦。',
  ogTitle: '在线木吉他 · Yinyue',
  ogDescription: '木吉他采样指板，打开网页就能弹。',
  path: '/guitar',
  breadcrumbs: [
    { name: '首页', path: '/' },
    { name: '木吉他', path: '/guitar' },
  ],
})
</script>

<template>
  <InstrumentShell
    instrument="guitar"
    title="木吉他"
    english="Acoustic Guitar"
    summary="曲目下拉可用吉他弹经典旋律；也有和弦进行。技巧见弹框。"
  >
    <GuitarFretboard />
  </InstrumentShell>
</template>
