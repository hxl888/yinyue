import { computed, readonly, ref } from 'vue'
import { SKINS, SKIN_STORAGE_KEY, applySkin, getSkin, type SkinId } from '~/utils/skins'

const skinId = ref<SkinId>('stage')

export function useSkin() {
  function setSkin(id: SkinId) {
    skinId.value = id
    applySkin(id)
    try {
      localStorage.setItem(SKIN_STORAGE_KEY, id)
    } catch {
      /* ignore */
    }
  }

  function init() {
    if (typeof window === 'undefined') return
    let saved: string | null = null
    try {
      saved = localStorage.getItem(SKIN_STORAGE_KEY)
    } catch {
      /* ignore */
    }
    const skin = getSkin(saved)
    skinId.value = skin.id
    applySkin(skin.id)
  }

  return {
    skinId: readonly(skinId),
    skins: SKINS,
    setSkin,
    init,
    current: computed(() => getSkin(skinId.value)),
  }
}
