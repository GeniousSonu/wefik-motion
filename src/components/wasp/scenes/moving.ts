import { onFrame } from '@/lib/wefik/wasp'

/**
 * Marks elements with `data-moving` for as long as something is changing their style, which is what the page draws in
 * yellow. It looks at the elements themselves, so it is right whatever moves them, and it sleeps once they are still.
 */
export function watchMoving(elements: HTMLElement[], parts = (element: HTMLElement) => element.style.cssText) {
  const seen = elements.map(parts)
  const still = elements.map(() => Infinity)
  let stop: (() => void) | null = null
  const sleep = () => {
    stop?.()
    stop = null
    elements.forEach((element) => element.removeAttribute('data-moving'))
  }
  return {
    /** Something may be about to move. */
    wake: () => {
      let quiet = 0
      stop?.()
      stop = onFrame(() => {
        let any = false
        elements.forEach((element, index) => {
          const now = parts(element)
          still[index] = now === seen[index] ? still[index] + 1 : 0
          seen[index] = now
          // A few frames of patience, or it would flicker at the top of a swing.
          const moving = still[index] < 8
          any ||= moving
          if (moving !== element.hasAttribute('data-moving')) element.toggleAttribute('data-moving', moving)
        })
        quiet = any ? 0 : quiet + 1
        if (quiet > 20) sleep()
      })
    },
    sleep,
  }
}
