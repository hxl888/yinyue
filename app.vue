<script setup lang="ts">
const MQ = '(max-width: 720px)'
let mql: MediaQueryList | null = null

function syncH5() {
  if (!import.meta.client || !mql) return
  document.documentElement.classList.toggle('is-h5', mql.matches)
}

onMounted(() => {
  mql = window.matchMedia(MQ)
  syncH5()
  mql.addEventListener('change', syncH5)
})

onBeforeUnmount(() => {
  mql?.removeEventListener('change', syncH5)
})
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
