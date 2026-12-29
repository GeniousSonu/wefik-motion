/**
 * WASP gestures: things that answer a hand. Each returns a stop function and is undone by its scope.
 * What only a mouse can do is left off on touch screens, and nothing here is the only way to reach anything.
 */
import { animate, onRevert, toTargets, type Target } from '@/lib/wefik/wasp'
import { chase, elastic, numberOf, restingPlace, type SpringSettings } from '@/lib/wefik/wasp-physics'

const elementsOf = (target: Target) => toTargets(target).filter((item): item is HTMLElement => item instanceof Element)
type Handlers = { [Name in keyof HTMLElementEventMap]?: (event: HTMLElementEventMap[Name]) => void }

/** Listens until stopped. */
function listen(element: EventTarget, handlers: Handlers): () => void {
  const list = Object.entries(handlers) as [string, EventListener][]
  for (const [name, handler] of list) element.addEventListener(name, handler)
  return () => list.forEach(([name, handler]) => element.removeEventListener(name, handler))
}
const all = (stops: (() => void)[]) => {
  const stop = () => stops.forEach((each) => each())
  onRevert(stop)
  return stop
}

/** Leans towards the mouse while it is near. `strength` is the share of the distance it covers. */
export function magnetic(target: Target, { strength = 0.35, radius = 90, spring }: { strength?: number; radius?: number; spring?: SpringSettings } = {}) {
  return all(
    elementsOf(target).map((element) => {
      const body = chase(element, { x: 0, y: 0 }, spring ?? { stiffness: 180, damping: 15 })
      let close = false
      return listen(window, {
        pointermove: (event) => {
          if (event.pointerType === 'touch') return
          const box = element.getBoundingClientRect()
          // Its own lean is taken off, or it would chase itself.
          const { x, y } = body.values
          const [dx, dy] = [event.clientX - (box.left - x + box.width / 2), event.clientY - (box.top - y + box.height / 2)]
          const near = Math.abs(dx) < box.width / 2 + radius && Math.abs(dy) < box.height / 2 + radius
          if (near) body.to({ x: dx * strength, y: dy * strength })
          else if (close) body.to({ x: 0, y: 0 })
          close = near
        },
      })
    }),
  )
}

/** Turns a card towards the mouse in 3D. Children can stand out from it with their own translateZ. */
export function tilt(target: Target, { max = 12, perspective = 800, lift = 1.02, spring }: { max?: number; perspective?: number; lift?: number; spring?: SpringSettings } = {}) {
  return all(
    elementsOf(target).map((element) => {
      const body = chase(element, { perspective, rotateX: 0, rotateY: 0, scale: 1 }, spring ?? { stiffness: 150, damping: 18 })
      const { transformStyle } = element.style
      element.style.transformStyle = 'preserve-3d'
      const stop = listen(element, {
        pointermove: (event) => {
          if (event.pointerType === 'touch') return
          const box = element.getBoundingClientRect()
          body.to({ rotateY: ((event.clientX - box.left) / box.width - 0.5) * 2 * max, rotateX: ((event.clientY - box.top) / box.height - 0.5) * -2 * max, scale: lift })
        },
        pointerleave: () => body.to({ rotateX: 0, rotateY: 0, scale: 1 }),
      })
      return () => {
        stop()
        element.style.transformStyle = transformStyle
      }
    }),
  )
}

/** Gives a little under a finger, a click or the space bar, and springs back. */
export function press(target: Target, { scale = 0.95, spring }: { scale?: number; spring?: SpringSettings } = {}) {
  return all(
    elementsOf(target).map((element) => {
      const body = chase(element, { scale: 1 }, spring ?? { stiffness: 500, damping: 22 })
      const down = () => body.to({ scale })
      const up = () => body.to({ scale: 1 })
      const isPress = (event: KeyboardEvent) => event.key === ' ' || event.key === 'Enter'
      return listen(element, { pointerdown: down, pointerup: up, pointerleave: up, pointercancel: up, keydown: (event) => isPress(event) && down(), keyup: (event) => isPress(event) && up(), blur: up })
    }),
  )
}

/** Keeps an element at the mouse while it is inside `within`, trailing a little. The element should be fixed, with pointer-events: none. */
export function followPointer(target: Target, { within = document.documentElement, offset = [0, 0], spring }: { within?: Target; offset?: readonly [number, number]; spring?: SpringSettings } = {}) {
  const areas = elementsOf(within)
  return all(
    elementsOf(target).flatMap((element) => {
      const body = chase(element, { x: 0, y: 0 }, spring ?? { stiffness: 260, damping: 26 })
      const show = chase(element, { opacity: 0, scale: 0.6 }, { stiffness: 260, damping: 26 })
      show.set({})
      let inside = false
      return areas.map((area) =>
        listen(area, {
          pointermove: (event) => {
            if (event.pointerType === 'touch') return
            const goal = { x: event.clientX + offset[0], y: event.clientY + offset[1] }
            // It appears at the pointer. It does not fly in from the corner.
            if (inside) body.to(goal)
            else body.set(goal)
            inside = true
            show.to({ opacity: 1, scale: 1 })
          },
          pointerleave: () => {
            inside = false
            show.to({ opacity: 0, scale: 0.6 })
          },
        }),
      )
    }),
  )
}

export interface DragState {
  /** Pixels from where it began, across. */
  x: number
  /** Pixels from where it began, down. */
  y: number
  /** Pixels a second. */
  velocityX: number
  /** Pixels a second, down. */
  velocityY: number
}
export interface DragOptions {
  /** The directions it may be moved in. */
  axis?: 'x' | 'y' | 'both'
  /** Limits: a box the element stays inside, or numbers in pixels from where it began. */
  bounds?: Element | { left?: number; right?: number; top?: number; bottom?: number }
  /** How far it gives past a limit, from 0 (not at all) to 1. */
  give?: number
  /** Slides on after being let go. False stops it where it is. */
  momentum?: boolean
  /** Places it settles on: pixel positions along each axis. */
  snap?: { x?: readonly number[]; y?: readonly number[] }
  /** Pixels for each press of an arrow key. The element is made focusable. 0 turns keys off. */
  step?: number
  /** The spring that carries it to where it settles. */
  spring?: SpringSettings
  /** Runs when a drag begins. */
  onStart?: () => void
  /** Runs whenever it has moved. */
  onMove?: (state: DragState) => void
  /** `rest` is where it will come to a stop. */
  onEnd?: (state: DragState, rest: { x: number; y: number }) => void
}

/** Seconds in which the speed of a hand is mostly forgotten. */
const memory = 0.03

/** Lets an element be dragged by mouse, finger, pen or arrow keys. */
export function drag(target: Target, { axis = 'both', bounds, give = 0.35, momentum = true, snap, step = 24, spring, onStart, onMove, onEnd }: DragOptions = {}) {
  return all(
    elementsOf(target).map((element) => {
      const body = chase(element, { x: numberOf(element, 'x'), y: numberOf(element, 'y') }, spring ?? { stiffness: 260, damping: 28 })
      const state: DragState = { ...body.values, velocityX: 0, velocityY: 0 }
      let grip: { x: number; y: number; at: number; fromX: number; fromY: number } | null = null
      let limits = { left: -Infinity, right: Infinity, top: -Infinity, bottom: Infinity }
      const { touchAction, cursor } = element.style
      // The page can still be scrolled across the direction of the drag.
      element.style.touchAction = axis === 'x' ? 'pan-y' : axis === 'y' ? 'pan-x' : 'none'
      element.style.cursor = 'grab'
      if (step && !element.matches('a, button, input, select, textarea, [tabindex]')) element.tabIndex = 0

      const measure = () => {
        if (!bounds) return
        if (!(bounds instanceof Element)) limits = { ...limits, ...bounds }
        else {
          const [box, own] = [bounds.getBoundingClientRect(), element.getBoundingClientRect()]
          const { x, y } = body.values
          limits = { left: x + box.left - own.left, right: x + box.right - own.right, top: y + box.top - own.top, bottom: y + box.bottom - own.bottom }
        }
      }
      const inside = (x: number, y: number) => ({ x: Math.min(Math.max(x, limits.left), limits.right), y: Math.min(Math.max(y, limits.top), limits.bottom) })
      const nearest = (value: number, points?: readonly number[]) => (points?.length ? points.reduce((best, point) => (Math.abs(point - value) < Math.abs(best - value) ? point : best)) : value)

      const end = (event: PointerEvent) => {
        if (!grip) return
        // A hand that stopped before letting go puts it down. It does not throw. A frame or two between the last move and this is no stop.
        const rested = Math.exp(-Math.max((event.timeStamp - grip.at) / 1000 - 0.03, 0) / memory)
        state.velocityX *= rested
        state.velocityY *= rested
        grip = null
        element.style.cursor = 'grab'
        const free = momentum ? { x: restingPlace(state.x, state.velocityX), y: restingPlace(state.y, state.velocityY) } : state
        const goal = inside(nearest(free.x, snap?.x), nearest(free.y, snap?.y))
        if (momentum) body.push({ x: state.velocityX, y: state.velocityY })
        body.to(goal)
        onEnd?.({ ...state }, goal)
        // The next arrow key counts from where it is going to settle.
        Object.assign(state, goal, { velocityX: 0, velocityY: 0 })
      }
      const stop = listen(element, {
        pointerdown: (event) => {
          if (event.button) return
          measure()
          element.setPointerCapture(event.pointerId)
          Object.assign(state, body.values, { velocityX: 0, velocityY: 0 })
          body.set(body.values)
          grip = { x: event.clientX, y: event.clientY, at: event.timeStamp, fromX: state.x, fromY: state.y }
          element.style.cursor = 'grabbing'
          onStart?.()
        },
        pointermove: (event) => {
          if (!grip) return
          const seconds = Math.max(event.timeStamp - grip.at, 8) / 1000
          const x = axis === 'y' ? state.x : elastic(grip.fromX + event.clientX - grip.x, limits.left, limits.right, give)
          const y = axis === 'x' ? state.y : elastic(grip.fromY + event.clientY - grip.y, limits.top, limits.bottom, give)
          // A running average over the last moments: letting go throws at the speed of the hand, not of its last twitch.
          const old = Math.exp(-seconds / memory)
          state.velocityX = state.velocityX * old + ((x - state.x) / seconds) * (1 - old)
          state.velocityY = state.velocityY * old + ((y - state.y) / seconds) * (1 - old)
          Object.assign(state, { x, y })
          grip.at = event.timeStamp
          body.set({ x, y })
          onMove?.({ ...state })
        },
        pointerup: end,
        pointercancel: end,
        keydown: (event) => {
          const by = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[event.key]
          if (!step || !by || (axis === 'x' && by[1]) || (axis === 'y' && by[0])) return
          event.preventDefault()
          measure()
          const goal = inside(state.x + by[0] * step, state.y + by[1] * step)
          Object.assign(state, goal, { velocityX: 0, velocityY: 0 })
          body.to(goal)
          onMove?.({ ...state })
        },
      })
      return () => {
        stop()
        Object.assign(element.style, { touchAction, cursor })
      }
    }),
  )
}

/** Tells a quick flick from a slow drag or a tap. */
export function swipe(target: Target, on: { left?: () => void; right?: () => void; up?: () => void; down?: () => void }, { distance = 40, time = 500 }: { distance?: number; time?: number } = {}) {
  return all(
    elementsOf(target).map((element) => {
      let from: { x: number; y: number; at: number } | null = null
      return listen(element, {
        pointerdown: (event) => {
          from = { x: event.clientX, y: event.clientY, at: event.timeStamp }
        },
        pointerup: (event) => {
          if (!from) return
          const [dx, dy] = [event.clientX - from.x, event.clientY - from.y]
          const quick = event.timeStamp - from.at < time
          from = null
          if (!quick || Math.max(Math.abs(dx), Math.abs(dy)) < distance) return
          if (Math.abs(dx) > Math.abs(dy)) (dx < 0 ? on.left : on.right)?.()
          else (dy < 0 ? on.up : on.down)?.()
        },
        pointercancel: () => {
          from = null
        },
      })
    }),
  )
}

/** Draws attention to what has keyboard focus: a ring that closes in on it. */
export function focusRing(target: Target, { color = 'currentColor', gap = 4 }: { color?: string; gap?: number } = {}) {
  return all(
    elementsOf(target).map((element) => {
      const { outline, outlineOffset } = element.style
      const stop = listen(element, {
        focus: () => {
          if (!element.matches(':focus-visible')) return
          element.style.outline = `2px solid ${color}`
          animate(element, { outlineOffset: [gap + 12, gap] }, { duration: 0.25 })
        },
        blur: () => Object.assign(element.style, { outline, outlineOffset }),
      })
      return stop
    }),
  )
}
