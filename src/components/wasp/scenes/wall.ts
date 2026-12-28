import { animate, onFrame, prefersReducedMotion, type Playable, type Scope } from '@/lib/wefik/wasp'
import { play, presets, type PresetName } from '@/lib/wefik/wasp-presets'
import { inView } from '@/lib/wefik/wasp-scroll'
import type { Setup } from './Later'

const REST = 3.4

/** Thirty tiles, each finished as it comes from the server. Only a few move at once; the others wait on their last frame. */
export const setup: Setup = (root) => {
  const tiles = [...root.querySelectorAll<HTMLElement>('[data-tile]')].map((tile) => {
    const name = tile.dataset.tile as PresetName
    const stage = tile.querySelector<HTMLElement>('[data-stage]')!
    return { tile, name, stage, on: presets[name].on, first: stage.innerHTML, live: null as Scope | null, ride: null as Playable | null }
  })
  type Tile = (typeof tiles)[number]

  const stop = (each: Tile) => {
    each.ride?.stop()
    each.live?.revert()
    each.ride = each.live = null
  }
  const start = (each: Tile) => {
    stop(each)
    each.live = play(each.stage.querySelector('[data-here]'), each.name)
    // Not to the very end: the space below is only there to scroll through, and it would be left looking at that.
    const [last, held] = [each.stage.querySelector<HTMLElement>('.gap:last-child'), each.stage.querySelector('[data-wasp-pin]')]
    const spare = last ? last.offsetHeight * (held ? 1 : 0.65) : 0
    const far = each.stage.scrollHeight - each.stage.clientHeight - spare
    if (each.on !== 'scroll' || far < 2 || prefersReducedMotion()) return
    const box = { top: 0 }
    each.ride = animate(box, { top: [0, far] }, { duration: REST - 0.4, ease: 'inOutSine', onUpdate: () => void (each.stage.scrollTop = box.top) })
  }

  const seen = new Set<Tile>()
  const many = matchMedia('(min-width: 48rem)')
  let next = 0
  let clock = REST
  const turn = () => {
    // What answers a hand is left for the hand, and a tile somebody is touching is left alone.
    const waiting = [...seen].filter(({ on, stage }) => (on === 'view' || on === 'scroll') && !stage.matches(':hover, :focus-within'))
    const room = Math.min(many.matches ? 6 : 3, waiting.length)
    for (let i = 0; i < room; i++) start(waiting[(next + i) % waiting.length])
    next = waiting.length ? (next + room) % waiting.length : 0
  }

  let halt: (() => void) | null = null
  inView(tiles.map(({ tile }) => tile), (element) => {
    const each = tiles.find(({ tile }) => tile === element)!
    seen.add(each)
    if (each.on !== 'view' && each.on !== 'scroll') start(each)
    if (!prefersReducedMotion())
      halt ??= onFrame((delta) => {
        clock += delta
        if (clock < REST) return
        clock = 0
        turn()
      })
    return () => {
      seen.delete(each)
      stop(each)
      if (seen.size) return
      halt?.()
      halt = null
      clock = REST
    }
  }, { amount: 0.5, once: false })

  const press = (event: Event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>('button')
    if (button?.hasAttribute('data-replay')) start(tiles.find(({ tile }) => tile.contains(button))!)
    if (!button?.dataset.group) return
    root.querySelectorAll('[data-group]').forEach((each) => each.setAttribute('aria-pressed', String(each === button)))
    for (const { tile, name } of tiles) tile.hidden = button.dataset.group !== 'All' && presets[name].group !== button.dataset.group
  }
  root.addEventListener('click', press)
  return () => {
    root.removeEventListener('click', press)
    halt?.()
    tiles.forEach(stop)
  }
}
