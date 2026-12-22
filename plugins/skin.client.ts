import { useSkin } from '~/composables/useSkin'

export default defineNuxtPlugin(() => {
  useSkin().init()
})
