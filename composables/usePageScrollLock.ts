/**
 * Lightweight page scroll lock for dialogs / sheets.
 * freeze mode: pin scrollY + block wheel/touch outside scrollable areas.
 */
export function usePageScrollLock(options: { scrollableSelector?: string } = {}) {
  const scrollableSelector = options.scrollableSelector ?? '.tips-body'
  let locked = false
  let lockedY = 0
  let lastTouchY = 0

  function canScrollInDir(el: HTMLElement, deltaY: number) {
    if (deltaY < 0) return el.scrollTop > 0
    if (deltaY > 0) return el.scrollTop + el.clientHeight < el.scrollHeight - 1
    return true
  }

  function scrollableHit(target: EventTarget | null) {
    if (!(target instanceof Element)) return null
    return target.closest(scrollableSelector) as HTMLElement | null
  }

  function onWheel(e: WheelEvent) {
    const el = scrollableHit(e.target)
    if (el && canScrollInDir(el, e.deltaY)) return
    e.preventDefault()
  }

  function onTouchStart(e: TouchEvent) {
    lastTouchY = e.touches[0]?.clientY ?? 0
  }

  function onTouchMove(e: TouchEvent) {
    const y = e.touches[0]?.clientY ?? 0
    const deltaY = lastTouchY - y
    lastTouchY = y
    const el = scrollableHit(e.target)
    if (el && canScrollInDir(el, deltaY)) return
    e.preventDefault()
  }

  function onScroll() {
    window.scrollTo(0, lockedY)
  }

  function lockPage(lock: boolean) {
    if (typeof window === 'undefined') return
    if (lock === locked) return
    locked = lock
    if (lock) {
      lockedY = window.scrollY
      document.documentElement.style.overflow = 'hidden'
      document.body.style.overflow = 'hidden'
      window.addEventListener('wheel', onWheel, { passive: false, capture: true })
      window.addEventListener('touchstart', onTouchStart, { passive: true, capture: true })
      window.addEventListener('touchmove', onTouchMove, { passive: false, capture: true })
      window.addEventListener('scroll', onScroll, { passive: false })
    } else {
      document.documentElement.style.overflow = ''
      document.body.style.overflow = ''
      window.removeEventListener('wheel', onWheel, true)
      window.removeEventListener('touchstart', onTouchStart, true)
      window.removeEventListener('touchmove', onTouchMove, true)
      window.removeEventListener('scroll', onScroll)
      window.scrollTo(0, lockedY)
    }
  }

  onUnmounted(() => lockPage(false))

  return { lockPage }
}
