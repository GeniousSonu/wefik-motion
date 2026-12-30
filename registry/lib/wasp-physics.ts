/** WASP physics: values that chase a goal and keep their speed when the goal moves. */
import { everyFrame, keep, onRevert, prefersReducedMotion, read, toTargets, withUnit, write, type Target } from '@/lib/wefik/wasp'

export interface SpringSettings {
  /** How hard it pulls. More is faster. */
  stiffness?: number
  /** How soon it comes to rest. Less swings for longer. */
  damping?: number
  /** How heavy it is. More is slower to start and to stop. */
  mass?: number
}

/** One step of a damped spring. Split into short steps, so a slow frame cannot make it explode. */
export function springStep(state: { value: number; velocity: number }, goal: number, delta: number, { stiffness = 210, damping = 24, mass = 1 }: SpringSettings = {}) {
  const parts = Math.max(Math.ceil(delta / 0.004), 1)
  const dt = delta / parts
  for (let i = 0; i < parts; i++) {
    state.velocity += ((-stiffness * (state.value - goal) - damping * state.velocity) / mass) * dt
    state.value += state.velocity * dt
  }
}

export interface Chase<Key extends string> {
  /** Sends the values towards a new goal, from wherever they are and however fast they are going. */
  to: (goal: Partial<Record<Key, number>>) => void
  /** Puts them somewhere at once. */
  set: (values: Partial<Record<Key, number>>) => void
  /** Gives them a push, in units a second. */
  push: (velocity: Partial<Record<Key, number>>) => void
  /** Where the values are now. */
  readonly values: Record<Key, number>
  /** Stops it where it is. */
  stop: () => void
}

/**
 * Follows a moving goal with a spring: a pointer, a drag, a live number.
 *
 *     const card = chase('.card', { x: 0, y: 0 })
 *     addEventListener('pointermove', (event) => card.to({ x: event.clientX, y: event.clientY }))
 *
 * It only runs while something is still moving. With reduced motion it goes straight to each goal.
 */
export function chase<Key extends string>(target: Target, start: Record<Key, number>, spring: SpringSettings = {}, onUpdate?: (values: Record<Key, number>) => void): Chase<Key> {
  const items = toTargets(target)
  const keys = Object.keys(start) as Key[]
  const state = Object.fromEntries(keys.map((key) => [key, { value: start[key], velocity: 0 }])) as Record<Key, { value: number; velocity: number }>
  const goal = { ...start }
  const kept = items.flatMap((item) => keys.map((key) => keep(item, key)))
  let stopFrame: (() => void) | null = null

  const show = () => {
    for (const item of items) for (const key of keys) write(item, key, item instanceof Element ? withUnit(key, Math.round(state[key].value * 1000) / 1000) : String(state[key].value))
    onUpdate?.(Object.fromEntries(keys.map((key) => [key, state[key].value])) as Record<Key, number>)
  }
  const rest = () => {
    stopFrame?.()
    stopFrame = null
  }
  const run = () => {
    if (prefersReducedMotion()) {
      for (const key of keys) state[key] = { value: goal[key], velocity: 0 }
      show()
      return
    }
    stopFrame ??= everyFrame((delta) => {
      let moving = false
      for (const key of keys) {
        const each = state[key]
        springStep(each, goal[key], delta, spring)
        // Small enough that nobody can see it, whatever the unit is: a fraction of the distance it has come from.
        if (Math.abs(each.velocity) > 0.02 || Math.abs(goal[key] - each.value) > 0.005) moving = true
        else Object.assign(each, { value: goal[key], velocity: 0 })
      }
      show()
      if (!moving) rest()
    })
  }
  onRevert(() => {
    rest()
    kept.forEach((restore) => restore())
  })

  return {
    to: (values) => {
      Object.assign(goal, values)
      run()
    },
    set: (values) => {
      Object.assign(goal, values)
      for (const key of Object.keys(values) as Key[]) state[key] = { value: values[key]!, velocity: 0 }
      show()
    },
    push: (velocity) => {
      for (const key of Object.keys(velocity) as Key[]) state[key].velocity += velocity[key]!
      run()
    },
    get values() {
      return Object.fromEntries(keys.map((key) => [key, state[key].value])) as Record<Key, number>
    },
    stop: rest,
  }
}

/** Where something let go at `velocity` will come to rest. Friction from 1 (ice) to 10 (carpet). */
export const restingPlace = (value: number, velocity: number, friction = 4) => value + velocity / friction

/** Past an edge, each further pixel counts for less, so it feels held and not stopped. */
export function elastic(value: number, min: number, max: number, give = 0.35): number {
  const over = value < min ? value - min : value > max ? value - max : 0
  if (!over) return value
  const reach = 200 * give
  return (value < min ? min : max) + (reach ? Math.sign(over) * reach * (1 - Math.exp(-Math.abs(over) / 200)) : 0)
}

/** The number a property holds now, without its unit. */
export const numberOf = (target: Element | object, key: string) => parseFloat(String(read(target, key))) || 0
