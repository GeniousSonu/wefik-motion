/** WASP page transitions: one view gives way to the next, using the browser's View Transitions where it has them. */
import { prefersReducedMotion, toLinear, type Ease } from '@/lib/wefik/wasp'

type Frames = Record<string, string[]>
interface Look {
  in?: Frames
  out?: Frames
  /** The old view lies on top and is taken away, instead of the new one arriving over it. */
  oldOnTop?: boolean
}
export interface Point {
  /** Pixels from the left of the window. */
  x: number
  /** Pixels from the top of the window. */
  y: number
}

const looks = {
  fade: () => ({ in: { opacity: ['0', '1'] }, out: { opacity: ['1', '0'] } }),
  slide: () => ({ in: { transform: ['translateX(100%)', 'none'] }, out: { transform: ['none', 'translateX(-30%)'], filter: ['none', 'brightness(0.6)'] } }),
  lift: () => ({ in: { transform: ['translateY(100%)', 'none'] }, out: { transform: ['none', 'translateY(-20%) scale(0.95)'], filter: ['none', 'brightness(0.6)'] } }),
  zoom: () => ({ in: { opacity: ['0', '1'], transform: ['scale(0.92)', 'none'] }, out: { opacity: ['1', '0'], transform: ['none', 'scale(1.08)'] } }),
  wipe: () => ({ in: { clipPath: ['inset(0 0 0 100%)', 'inset(0 0 0 0)'] } }),
  /** A circle that opens from a point, such as the button that was pressed. */
  iris: ({ x, y }: Point) => {
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    return { in: { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] } }
  },
  diagonal: () => ({ in: { clipPath: ['polygon(0 0, 0 0, 0 0)', 'polygon(0 0, 200% 0, 0 200%)'] } }),
  shutter: () => ({ oldOnTop: true, out: { clipPath: ['inset(0 0 0 0)', 'inset(50% 0 50% 0)'] } }),
} satisfies Record<string, (from: Point) => Look>

export type PageLook = keyof typeof looks

export interface PageTransitionOptions {
  /** Which transition to use. */
  look?: PageLook
  /** Seconds. */
  duration?: number
  /** How it speeds up and slows down. */
  ease?: Ease
  /** Where `iris` opens from, in window pixels. The middle when left out. */
  from?: Point
  /** Makes a framework draw at once. The React hook file passes flushSync here; others can wait inside `update` instead. */
  flush?: (work: () => void) => void
}

const styleId = 'wasp-page-style'

/**
 * Changes the page inside a transition. `update` makes the change, and may return a promise that settles once it is done.
 * In React, use the version from use-wasp, which waits for the new state to be drawn.
 * Without View Transitions, or with reduced motion, the change simply happens.
 */
export async function pageTransition(update: () => void | Promise<void>, { look = 'fade', duration = 0.7, ease = 'inOutQuint', from, flush = (work) => work() }: PageTransitionOptions = {}): Promise<void> {
  if (typeof document.startViewTransition !== 'function' || prefersReducedMotion()) {
    await update()
    return
  }
  const chosen: Look = looks[look](from ?? { x: innerWidth / 2, y: innerHeight / 2 })
  // The browser's own cross-fade is turned off, and the layers are stacked the way this look needs.
  document.getElementById(styleId)?.remove()
  const style = document.createElement('style')
  style.id = styleId
  style.textContent = `::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}::view-transition-old(root){z-index:${chosen.oldOnTop ? 2 : 1}}::view-transition-new(root){z-index:${chosen.oldOnTop ? 1 : 2}}`
  document.head.append(style)

  const transition = document.startViewTransition(async () => {
    let waiting: void | Promise<void>
    // The new view has to be on the page before the browser takes its picture.
    flush(() => {
      waiting = update()
    })
    await waiting!
  })
  try {
    await transition.ready
    const timing = { duration: duration * 1000, easing: toLinear(ease, 40), fill: 'both' as const }
    if (chosen.in) document.documentElement.animate(chosen.in, { ...timing, pseudoElement: '::view-transition-new(root)' })
    if (chosen.out) document.documentElement.animate(chosen.out, { ...timing, pseudoElement: '::view-transition-old(root)' })
  } catch {
    // A second transition, or a hidden tab, skips this one. The change itself has still been made.
  }
  await transition.finished.catch(() => {})
  if (document.getElementById(styleId) === style) style.remove()
}
