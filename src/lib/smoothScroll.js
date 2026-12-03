import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

// Slower, smoother page scrolling. Lower wheelMultiplier = slower wheel scroll.
let lenis = null

export function initSmoothScroll() {
  if (lenis || typeof window === 'undefined') return lenis
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null
  lenis = new Lenis({
    autoRaf: true,
    wheelMultiplier: 0.4,
    touchMultiplier: 0.65,
    lerp: 0.07,
    // Let the course bookshelf keep handling its own horizontal / shift+wheel gestures.
    virtualScroll: ({ event }) => !(event.shiftKey && event.target?.closest?.('.study-books-stage')),
  })
  return lenis
}

export const stopSmoothScroll = () => lenis?.stop()
export const startSmoothScroll = () => lenis?.start()
