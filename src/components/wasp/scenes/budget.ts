import { animate, onFrame, prefersReducedMotion } from '@/lib/wefik/wasp'
import { budget, type Budget, type BudgetLevel } from '@/lib/wefik/wasp-budget'
import { inView } from '@/lib/wefik/wasp-scroll'
import type { Setup } from './Later'

const says: Record<BudgetLevel, string> = { full: 'Moving', half: 'Half rate', rest: 'Resting' }
/** A frame slower than this counts as late here: a little under 50 a second, as budget() has it. */
const LATE = 0.022
/** Milliseconds of pretend work a frame, at the very most. */
const MOST = 60
/** And at the least, for a device that was busy enough already. */
const LEAST = 4

/** Specks that are only for looks, a bar that is not, and a button that makes the page too busy for both. */
export const setup: Setup = (root) => {
  const find = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-${name}]`)!
  const [stage, bar, stress, guard] = [find('stage'), find('bar'), find<HTMLButtonElement>('stress'), find<HTMLButtonElement>('guard')]
  const out = Object.fromEntries([...root.querySelectorAll<HTMLElement>('[data-out]')].map((each) => [each.dataset.out, each]))

  // Spread evenly and then nudged, the same way every time, so no two lie on top of each other.
  const [columns, rows] = stage.clientWidth < 640 ? [20, 12] : [40, 15]
  const specks = Array.from({ length: columns * rows }, (_, index) => {
    const speck = document.createElement('span')
    const nudge = (by: number) => ((index * by) % 1) - 0.5
    speck.style.left = `${(((index % columns) + 0.5 + nudge(0.618) * 0.8) / columns) * 100}%`
    speck.style.top = `${((Math.floor(index / columns) + 0.5 + nudge(0.414) * 0.8) / rows) * 100}%`
    return speck
  })
  stage.prepend(...specks)

  if (prefersReducedMotion()) {
    stress.disabled = guard.disabled = true
    out.level.textContent = 'Resting'
    stage.dataset.level = 'rest'
    return () => specks.forEach((speck) => speck.remove())
  }

  let watching: Budget | null = null
  let seen = false
  let on = true
  let busy = false
  /** Pretend work in each frame. It grows until the page can only just not keep up, whatever the machine. */
  let work = 0
  let near = false
  let enough = false
  let pace = 1 / 60

  const show = (level: BudgetLevel) => {
    if (level !== 'full') enough = true
    stage.dataset.level = level
    out.level.textContent = says[level]
  }
  const watch = () => {
    watching?.stop()
    watching = on && seen ? budget({ onChange: show }) : null
    show('full')
  }
  const setBusy = (next: boolean) => {
    busy = next
    work = 0
    near = enough = false
    stress.setAttribute('aria-pressed', String(busy))
    stress.textContent = busy ? 'Stop the stress' : 'Stress this page'
  }

  const drift = animate(
    specks,
    { x: (index) => [-14, 14 + (index % 5) * 4], y: (index) => [16 + (index % 7) * 3, -16], rotate: (index) => [0, index % 2 ? 180 : -180] },
    { duration: 1.6, ease: 'inOutSine', stagger: (index) => (index % 13) * 0.12, repeat: Infinity, yoyo: true, autoplay: false, decorative: true },
  )
  const run = animate(bar, { x: ['0%', '233.33%'] }, { duration: 1.4, ease: 'inOut', repeat: Infinity, yoyo: true, autoplay: false })

  inView(
    stage,
    () => {
      seen = true
      watch()
      drift.play()
      run.play()
      const stop = onFrame((_, real) => {
        pace += (real - pace) * 0.1
        if (!busy) return
        // Quickly to the first late frame, then in small steps, so that what the specks cost is what makes the difference.
        near ||= work >= LEAST && real > LATE
        if (work < LEAST || (!enough && pace < LATE)) work = Math.min(work + (near ? 0.05 : 0.4), MOST)
        for (const end = performance.now() + work; performance.now() < end; );
      })
      return () => {
        seen = false
        stop()
        drift.pause()
        run.pause()
        setBusy(false)
        watch()
      }
    },
    { amount: 0.2, once: false },
  )

  const press = () => setBusy(!busy)
  const toggle = () => {
    on = !on
    guard.setAttribute('aria-checked', String(on))
    watch()
  }
  stress.addEventListener('click', press)
  guard.addEventListener('click', toggle)
  const read = setInterval(() => {
    out.rate.textContent = seen ? String(Math.round(1 / pace)) : '–'
    out.work.textContent = `${Math.round(work)} ms`
  }, 400)

  return () => {
    clearInterval(read)
    stress.removeEventListener('click', press)
    guard.removeEventListener('click', toggle)
    watching?.stop()
    specks.forEach((speck) => speck.remove())
  }
}
