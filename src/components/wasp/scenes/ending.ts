import { animate, prefersReducedMotion, type Playable } from '@/lib/wefik/wasp'
import type { Setup } from './Later'

const anything = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const

/** Plays the page backwards to its start. The first sign of a visitor doing something else ends it there. */
export const setup: Setup = (root) => {
  let ride: Playable | null = null
  const cancel = () => {
    ride?.stop()
    ride = null
    anything.forEach((name) => window.removeEventListener(name, cancel))
  }
  const rewind = () => {
    cancel()
    if (prefersReducedMotion()) return window.scrollTo({ top: 0, behavior: 'instant' })
    const from = window.scrollY
    // The ease is applied to the value, so the page is moved by the value and not by the time.
    const page = { at: from }
    ride = animate(page, { at: [from, 0] }, { duration: 3, ease: 'inOut', onUpdate: () => window.scrollTo({ top: page.at, behavior: 'instant' }), onComplete: cancel })
    anything.forEach((name) => window.addEventListener(name, cancel, { passive: true }))
  }
  const button = root.querySelector('[data-rewind]')!
  button.addEventListener('click', rewind)
  return () => {
    button.removeEventListener('click', rewind)
    cancel()
  }
}
