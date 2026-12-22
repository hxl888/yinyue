<script setup lang="ts">
const { message, visible } = useToast()
</script>

<template>
  <Transition name="toast">
    <div v-if="visible" class="toast" role="status" aria-live="polite">
      {{ message }}
    </div>
  </Transition>
</template>

<style scoped>
.toast {
  position: fixed;
  left: 50%;
  bottom: calc(1.25rem + env(safe-area-inset-bottom));
  z-index: 95;
  transform: translateX(-50%);
  max-width: min(92vw, 360px);
  padding: 0.75rem 1.1rem;
  border-radius: 999px;
  background: var(--ink);
  color: #f7faf8;
  font-size: 0.88rem;
  font-weight: 600;
  box-shadow: var(--shadow);
  text-align: center;
}

.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.22s ease, transform 0.22s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translate(-50%, 8px);
}
</style>
