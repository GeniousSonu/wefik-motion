import { prefersReducedMotion, responsive, timeline } from '@/lib/wefik/wasp'
import { onScroll, smoothScroll, type SmoothScroll } from '@/lib/wefik/wasp-scroll'
import type { Setup } from './Later'

/** Scrolling down carries the row sideways, and the layers of each panel move by different amounts. */
export const setup: Setup = (root) => {
  let smooth: SmoothScroll | null = null
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-smooth]')]
  const press = (event: Event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>('[data-smooth]')
    if (!button) return
    smooth?.stop()
    smooth = button.dataset.smooth === 'on' ? smoothScroll({ anchors: false }) : null
    buttons.forEach((each) => each.setAttribute('aria-pressed', String(each === button)))
  }
  root.addEventListener('click', press)

  if (!prefersReducedMotion())
    responsive({
      // The same line as in the styles. Lower than that, the row is simply scrolled sideways by hand.
      '(min-height: 30rem)': () => {
        const row = root.querySelector<HTMLElement>('[data-track]')!
        const panels = row.children.length
        const line = timeline({ autoplay: false, defaults: { duration: 1, ease: 'linear' } }).to(row, { x: ['0%', `${(-100 * (panels - 1)) / panels}%`] }, { at: 0 })
        ;[...row.children].forEach((panel, index) => {
          // Each layer is in its proper place when its own panel is in the middle.
          const shift = (amount: number) => [`${-index * amount}%`, `${(panels - 1 - index) * amount}%`]
          line.to(panel.querySelector('[data-far]'), { x: shift(-9) }, { at: 0 })
          line.to(panel.querySelector('[data-near]'), { x: shift(-24) }, { at: 0 })
        })
        onScroll({ trigger: root, scrub: 0.1, animation: line, start: 'top top', end: 'bottom bottom' })
      },
    })
  return () => {
    root.removeEventListener('click', press)
    smooth?.stop()
  }
}
