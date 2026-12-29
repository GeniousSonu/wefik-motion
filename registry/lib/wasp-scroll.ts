/** WASP scrolling: animations tied to the scroll position, and smooth wheel scrolling. */
import { everyFrame, onRevert, prefersReducedMotion, toEase, toTargets, type Ease, type Playable, type Target } from '@/lib/wefik/wasp'

type Scroller = HTMLElement | Window
type Axis = 'x' | 'y'

const isWindow = (scroller: Scroller): scroller is Window => scroller === window
const boxOf = (scroller: Scroller) => (isWindow(scroller) ? document.documentElement : scroller)
const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

export function scrollOf(scroller: Scroller, axis: Axis = 'y') {
  const box = boxOf(scroller)
  const position = isWindow(scroller) ? (axis === 'y' ? window.scrollY : window.scrollX) : axis === 'y' ? scroller.scrollTop : scroller.scrollLeft
  const view = axis === 'y' ? (isWindow(scroller) ? window.innerHeight : box.clientHeight) : box.clientWidth
  return { position, view, max: Math.max((axis === 'y' ? box.scrollHeight : box.scrollWidth) - view, 0) }
}

/** The nearest box around the element that scrolls by itself, or the window. */
export function scrollerOf(element: Element, axis: Axis = 'y'): Scroller {
  for (let parent = element.parentElement; parent && parent !== document.body && parent !== document.documentElement; parent = parent.parentElement) {
    const style = getComputedStyle(parent)
    if (/auto|scroll|overlay/.test(axis === 'y' ? style.overflowY : style.overflowX)) return parent
  }
  return window
}

/** Where the element sits in the scrolled page. Read from layout, so an element that is moved by a transform still measures true. */
function placeOf(element: Element, scroller: Scroller, axis: Axis): { start: number; size: number } {
  const box = isWindow(scroller) ? null : scroller
  if (element instanceof HTMLElement) {
    const sum = (from: HTMLElement | null, until: HTMLElement | null) => {
      let total = 0
      let node = from
      while (node && node !== until) {
        total += axis === 'y' ? node.offsetTop : node.offsetLeft
        node = node.offsetParent as HTMLElement | null
      }
      return { total, reached: node === until }
    }
    const size = axis === 'y' ? element.offsetHeight : element.offsetWidth
    if (!box) return { start: sum(element, null).total, size }
    const inside = sum(element, box)
    // A scroller that is not positioned is skipped by offsetParent, so take its own place away.
    return { start: inside.reached ? inside.total : inside.total - sum(box, null).total - (axis === 'y' ? box.clientTop : box.clientLeft), size }
  }
  const rect = element.getBoundingClientRect()
  const outer = box?.getBoundingClientRect()
  const { position } = scrollOf(scroller, axis)
  return axis === 'y' ? { start: rect.top - (outer?.top ?? 0) + position, size: rect.height } : { start: rect.left - (outer?.left ?? 0) + position, size: rect.width }
}

const words: Record<string, number> = { top: 0, left: 0, start: 0, center: 0.5, bottom: 1, right: 1, end: 1 }
const toPixels = (part: string, size: number) => (part in words ? words[part] * size : part.endsWith('%') ? (parseFloat(part) / 100) * size : parseFloat(part) || 0)

/** "top 80%" is the scroll position where the element's top meets the line 80% down the view. "+=600" is measured from the start. */
export function resolveEdge(edge: string, place: { start: number; size: number }, view: number, from = 0): number {
  if (edge.startsWith('+=')) return from + toPixels(edge.slice(2), view)
  const [own, line = 'top'] = edge.trim().split(/\s+/)
  return place.start + toPixels(own, place.size) - toPixels(line, view)
}

interface Watching {
  measure: () => void
  update: () => void
  /** What it watches, for developer tools. */
  about: () => { element: Element; scroller: Scroller; axis: Axis; start: number; end: number; progress: number }
}
interface Watched {
  scroller: Scroller
  triggers: Set<Watching>
  stop: () => void
}
const watched = new Map<Scroller, Watched>()

function watch(scroller: Scroller, trigger: Watching) {
  let entry = watched.get(scroller)
  if (!entry) {
    let dirty: 'scroll' | 'layout' | null = null
    let cancel: (() => void) | null = null
    const triggers: Watched['triggers'] = new Set()
    const ask = (kind: 'scroll' | 'layout') => {
      dirty = dirty === 'layout' ? dirty : kind
      cancel ??= everyFrame(() => {
        cancel?.()
        cancel = null
        const kindNow = dirty
        dirty = null
        // Every read comes before every write, so a page full of triggers causes one layout.
        if (kindNow === 'layout') triggers.forEach((each) => each.measure())
        triggers.forEach((each) => each.update())
      })
    }
    const onScroll = () => ask('scroll')
    const onLayout = () => ask('layout')
    scroller.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onLayout)
    window.addEventListener('load', onLayout)
    // Late images and opened accordions move everything below them.
    const sizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(onLayout)
    if (isWindow(scroller)) sizes?.observe(document.body)
    else {
      sizes?.observe(scroller)
      for (const child of scroller.children) sizes?.observe(child)
    }
    void document.fonts?.ready.then(() => watched.has(scroller) && onLayout())
    entry = {
      scroller,
      triggers,
      stop: () => {
        cancel?.()
        scroller.removeEventListener('scroll', onScroll)
        window.removeEventListener('resize', onLayout)
        window.removeEventListener('load', onLayout)
        sizes?.disconnect()
      },
    }
    watched.set(scroller, entry)
  }
  const own = entry
  own.triggers.add(trigger)
  return () => {
    own.triggers.delete(trigger)
    if (own.triggers.size) return
    own.stop()
    watched.delete(scroller)
  }
}

/** Every trigger on the page and where it stands. For developer tools. */
export const allTriggers = () => [...watched.values()].flatMap(({ triggers }) => [...triggers].map((each) => each.about()))

/** Measures every trigger again. Only needed after a change WASP cannot see, such as moving elements by hand. */
export function refresh() {
  watched.forEach(({ triggers }) => {
    triggers.forEach((each) => each.measure())
    triggers.forEach((each) => each.update())
  })
}

export interface ScrollState {
  /** 0 at the start line, 1 at the end line. */
  progress: number
  /** 1 going down the page, -1 going up. */
  direction: 1 | -1
  /** Pixels a second. */
  velocity: number
  /** True between the start and the end line. */
  active: boolean
}

export interface ScrollOptions {
  /** The element that is watched. */
  trigger: string | Element
  /** Where it begins: the element's edge, then the line in the view it has to meet. */
  start?: string
  /** Where it ends, written the same way, or as a distance: "+=600". */
  end?: string
  /** What to play. */
  animation?: Playable
  /** True ties the animation to the scrollbar. A number does too, trailing behind by about that many seconds. */
  scrub?: boolean | number
  /** Play the animation backwards when scrolling back above the start. */
  reverse?: boolean
  /** Stop watching after the first time it is reached. */
  once?: boolean
  /** The direction of the scrolling: y is down the page. */
  axis?: Axis
  /** The scrolling box. Found by itself when left out. */
  scroller?: HTMLElement | Window
  /** Holds the trigger still while the page scrolls from start to end. It uses position: sticky, so no box around it may hide its overflow. */
  pin?: boolean
  /** Settles on the nearest of these points, from 0 to 1, when scrolling stops between start and end. */
  snap?: readonly number[]
  /** Runs when the start is passed going down. */
  onEnter?: (state: ScrollState) => void
  /** Runs when the end is passed going down. */
  onLeave?: (state: ScrollState) => void
  /** Runs when the end is passed going back up. */
  onEnterBack?: (state: ScrollState) => void
  /** Runs when the start is passed going back up. */
  onLeaveBack?: (state: ScrollState) => void
  /** Runs whenever the progress changes. */
  onUpdate?: (state: ScrollState) => void
}

export interface ScrollTrigger {
  /** The scroll position of the start line, in pixels. */
  readonly start: number
  /** The scroll position of the end line, in pixels. */
  readonly end: number
  /** How far between the two it is, from 0 to 1. */
  readonly progress: number
  /** Measures it again. */
  refresh: () => void
  /** Stops watching, and lets go of what it pinned. */
  stop: () => void
}

/** Plays, or scrubs, as an element moves through the view. */
export function onScroll(options: ScrollOptions): ScrollTrigger {
  const { animation, scrub = false, once = false, reverse = false, axis = 'y' } = options
  const element = toTargets(options.trigger)[0] as Element | undefined
  if (!element) return { start: 0, end: 0, progress: 0, refresh: () => {}, stop: () => {} }

  const scroller = options.scroller ?? scrollerOf(element, axis)
  const lag = typeof scrub === 'number' ? scrub : 0
  const reduced = prefersReducedMotion()
  let start = 0
  let end = 1
  let shown = -1
  let state: ScrollState = { progress: 0, direction: 1, velocity: 0, active: false }
  let zone = -1
  let before = { position: scrollOf(scroller, axis).position, at: performance.now() }
  let trail: (() => void) | null = null
  let done = false

  animation?.pause()

  // A taller box around the element gives it something to stick inside of. The element itself is not moved by script.
  let room: HTMLElement | null = null
  if (options.pin && element instanceof HTMLElement) {
    room = document.createElement('div')
    room.dataset.waspPin = ''
    const { position, top, left } = element.style
    element.before(room)
    room.append(element)
    element.style.position = 'sticky'
    onRevert(() => {
      room?.replaceWith(element)
      Object.assign(element.style, { position, top, left })
    })
  }

  const measure = () => {
    const { view, max } = scrollOf(scroller, axis)
    const place = placeOf(room ?? element, scroller, axis)
    if (room) {
      place.size = axis === 'y' ? (element as HTMLElement).offsetHeight : (element as HTMLElement).offsetWidth
      const from = resolveEdge(options.start ?? 'top top', place, view)
      const held = Math.max(resolveEdge(options.end ?? '+=100%', place, view, from) - from, 0)
      ;(element as HTMLElement).style[axis === 'y' ? 'top' : 'left'] = `${place.start - from}px`
      room.style[axis === 'y' ? 'height' : 'width'] = `${place.size + held}px`
      start = from
      end = from + Math.max(held, 1)
      return
    }
    start = resolveEdge(options.start ?? (scrub ? 'top bottom' : 'top 85%'), place, view)
    end = Math.max(resolveEdge(options.end ?? 'bottom top', place, view, start), start + 1)
    // Something at the very foot of the page still has to be able to finish.
    if (scrub && start < max && end > max) end = max
    if (!scrub && start > max) start = max
  }

  const show = (progress: number) => {
    // Most triggers on a long page are waiting or done, and have nothing new to draw.
    if (progress === shown) return
    shown = progress
    animation?.progress(progress)
  }

  const follow = () => {
    if (!animation) return
    // Reduced motion still gets the finished picture, just not the ride.
    if (reduced) return show(1)
    if (!lag) return show(state.progress)
    // Real time: what is tied to the scrollbar keeps up with it, even while everything else is slowed down or held.
    trail ??= everyFrame((_, delta) => {
      const next = shown + (state.progress - shown) * (1 - Math.exp((-delta * 4) / lag))
      if (Math.abs(state.progress - next) < 0.0005) {
        show(state.progress)
        trail?.()
        trail = null
      } else show(next)
    })
  }

  const update = () => {
    if (done) return
    const { position } = scrollOf(scroller, axis)
    const now = performance.now()
    const moved = position - before.position
    const seconds = Math.max(now - before.at, 1) / 1000
    before = { position, at: now }
    const next = position < start ? -1 : position > end ? 1 : 0
    state = {
      progress: clamp((position - start) / (end - start), 0, 1),
      direction: moved < 0 ? -1 : moved > 0 ? 1 : state.direction,
      velocity: moved / seconds,
      active: next === 0,
    }
    if (scrub) follow()
    options.onUpdate?.(state)
    if (next === zone) return
    const from = zone
    zone = next
    if (from === -1) {
      options.onEnter?.(state)
      if (!scrub) animation?.play()
      // A fast scroll can pass straight over it.
      if (next === 1) options.onLeave?.(state)
      if (once) stop()
    } else if (next === 1) options.onLeave?.(state)
    else {
      if (from === 1) options.onEnterBack?.(state)
      if (next === -1) {
        options.onLeaveBack?.(state)
        if (!scrub && reverse) animation?.reverse()
      }
    }
  }

  const unwatch = watch(scroller, { measure, update, about: () => ({ element, scroller, axis, start, end, progress: state.progress }) })
  const settle = () => {
    const { position } = scrollOf(scroller, axis)
    if (!options.snap?.length || reduced || position <= start || position >= end) return
    const nearest = options.snap.reduce((best, point) => (Math.abs(point - state.progress) < Math.abs(best - state.progress) ? point : best))
    const goal = Math.round(start + (end - start) * nearest)
    if (Math.abs(goal - position) > 2) scroller.scrollTo({ [axis === 'y' ? 'top' : 'left']: goal, behavior: 'smooth' })
  }
  if (options.snap) scroller.addEventListener('scrollend', settle)
  const stop = () => {
    if (done) return
    done = true
    trail?.()
    scroller.removeEventListener('scrollend', settle)
    unwatch()
  }
  onRevert(stop)
  measure()
  if (scrub) {
    // Start where the page already is, without trailing up from zero.
    const { position } = scrollOf(scroller, axis)
    show(reduced ? 1 : clamp((position - start) / (end - start), 0, 1))
  }
  update()

  return {
    get start() {
      return start
    },
    get end() {
      return end
    },
    get progress() {
      return state.progress
    },
    refresh: () => {
      measure()
      update()
    },
    stop,
  }
}

export interface ViewOptions {
  /** How much of the element has to be in view, from 0 to 1. */
  amount?: number
  /** Grows or shrinks the view, as a CSS margin. */
  margin?: string
  /** Stop watching after the first time. */
  once?: boolean
}

/**
 * Runs `enter` when an element comes into view; if that returns a function, it is run when the element leaves or the watching stops. For things
 * that need no exact position. An element that its own clip-path hides completely is never seen: use onScroll for those.
 */
export function inView(target: Target, enter: (element: Element) => void | (() => void), { amount = 0.2, margin = '0px', once = true }: ViewOptions = {}): () => void {
  const leaves = new Map<Element, () => void>()
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target: element } of entries) {
        if (isIntersecting && !leaves.has(element)) {
          leaves.set(element, enter(element) ?? (() => {}))
          if (once) observer.unobserve(element)
        } else if (!isIntersecting && leaves.has(element)) {
          leaves.get(element)!()
          leaves.delete(element)
        }
      }
    },
    { threshold: amount, rootMargin: margin },
  )
  for (const element of toTargets(target)) if (element instanceof Element) observer.observe(element)
  const stop = () => {
    observer.disconnect()
    leaves.forEach((leave) => leave())
    leaves.clear()
  }
  onRevert(stop)
  return stop
}

export interface SmoothOptions {
  /** The scrolling box. The page when left out. */
  scroller?: HTMLElement | Window
  /** How closely the page follows the wheel, from 0.02 (syrup) to 1 (at once). */
  lerp?: number
  /** Distance for each notch of the wheel. */
  wheel?: number
  /** Links to #sections glide instead of jumping. */
  anchors?: boolean
  /** Space to leave above an anchor, for a fixed header. */
  offset?: number
  /** Runs whenever the page moves. */
  onScroll?: (state: { position: number; velocity: number; progress: number }) => void
}

export interface SmoothScroll {
  /** Glides to a position, an element or a selector. */
  scrollTo: (to: number | string | Element, options?: { offset?: number; duration?: number; ease?: Ease; immediate?: boolean }) => void
  /** Holds the page still, for example behind a dialog. */
  pause: () => void
  /** Lets the page move again after pause. */
  resume: () => void
  /** Turns it off and gives scrolling back to the browser. */
  stop: () => void
}

/** Can something between the pointer and the scroller take this wheel movement itself? */
function takenInside(event: WheelEvent, scroller: Scroller): boolean {
  const limit = isWindow(scroller) ? document.documentElement : scroller
  for (let node = event.target as Element | null; node && node !== limit && node !== document.body; node = node.parentElement) {
    if (node.hasAttribute('data-wasp-native')) return true
    if (!(node instanceof HTMLElement) || node.scrollHeight <= node.clientHeight + 1) continue
    if (!/auto|scroll|overlay/.test(getComputedStyle(node).overflowY)) continue
    if (event.deltaY < 0 ? node.scrollTop > 0 : node.scrollTop + node.clientHeight < node.scrollHeight - 1) return true
  }
  return false
}

/**
 * Eases wheel scrolling. The page still scrolls for real, so sticky elements, anchors, find-in-page, keyboards and
 * screen readers go on working. Touch keeps the device's own momentum, and reduced motion turns the easing off.
 */
export function smoothScroll(options: SmoothOptions = {}): SmoothScroll {
  const { scroller = window, lerp = 0.12, wheel = 1, anchors = true, offset = 0 } = options
  const box = boxOf(scroller)
  const reduced = prefersReducedMotion()
  let target = scrollOf(scroller).position
  let position = target
  let written = target
  let velocity = 0
  let held = false
  let glide: { from: number; to: number; time: number; duration: number; ease: (t: number) => number } | null = null
  let stopFrame: (() => void) | null = null

  // The browser's own smoothing would fight ours.
  const behaviour = box.style.scrollBehavior
  box.style.scrollBehavior = 'auto'

  const put = (value: number) => {
    position = value
    if (isWindow(scroller)) window.scrollTo(window.scrollX, value)
    else scroller.scrollTop = value
    written = scrollOf(scroller).position
  }

  const rest = () => {
    stopFrame?.()
    stopFrame = null
    glide = null
    velocity = 0
  }

  const step = (_: number, delta: number) => {
    const { max } = scrollOf(scroller)
    target = clamp(target, 0, max)
    const from = position
    if (glide) {
      glide.time = Math.min(glide.time + delta, glide.duration)
      put(glide.from + (clamp(glide.to, 0, max) - glide.from) * glide.ease(glide.duration ? glide.time / glide.duration : 1))
      if (glide.time >= glide.duration) {
        target = position
        rest()
      }
      return
    }
    // The same feel at 60 and 144 frames a second.
    put(position + (target - position) * (1 - (1 - lerp) ** (delta * 60)))
    velocity = (position - from) / delta
    if (Math.abs(target - position) < 0.5) {
      put(target)
      rest()
    }
  }
  const run = () => {
    stopFrame ??= everyFrame(step)
  }

  const onWheel = (event: Event) => {
    const turn = event as WheelEvent
    // Pinch-zoom arrives as a wheel with ctrl held.
    if (turn.ctrlKey || turn.defaultPrevented || turn.shiftKey || Math.abs(turn.deltaX) > Math.abs(turn.deltaY)) return
    if (held) return turn.preventDefault()
    if (takenInside(turn, scroller)) return
    const { max, view } = scrollOf(scroller)
    const amount = turn.deltaY * (turn.deltaMode === 1 ? 32 : turn.deltaMode === 2 ? view : 1) * wheel
    // At either end, let the box around this one have it.
    if (!isWindow(scroller) && ((amount < 0 && target <= 0) || (amount > 0 && target >= max))) return
    turn.preventDefault()
    glide = null
    target = clamp(target + amount, 0, max)
    run()
  }

  const onNative = () => {
    const now = scrollOf(scroller).position
    options.onScroll?.({ position: now, velocity, progress: now / Math.max(scrollOf(scroller).max, 1) })
    // Keys, the scrollbar, a finger or find-in-page moved it: take that as the new truth.
    if (Math.abs(now - written) > 2) {
      rest()
      target = position = written = now
    }
  }

  const scrollTo: SmoothScroll['scrollTo'] = (to, { offset: gap = offset, duration = 1.1, ease = 'inOutQuint', immediate = false } = {}) => {
    const element = typeof to === 'number' ? null : (toTargets(to)[0] as Element | undefined)
    if (typeof to !== 'number' && !element) return
    const goal = clamp(typeof to === 'number' ? to : placeOf(element!, scroller, 'y').start - gap, 0, scrollOf(scroller).max)
    rest()
    if (immediate || reduced) {
      put(goal)
      target = goal
      return
    }
    position = scrollOf(scroller).position
    glide = { from: position, to: goal, time: 0, duration, ease: toEase(ease) }
    run()
  }

  const onClick = (event: Event) => {
    const click = event as MouseEvent
    if (click.defaultPrevented || click.button || click.metaKey || click.ctrlKey || click.shiftKey || click.altKey) return
    const link = (click.target as Element).closest?.('a[href*="#"]') as HTMLAnchorElement | null
    if (!link || link.origin !== location.origin || link.pathname !== location.pathname || link.search !== location.search || link.hash.length < 2) return
    const goal = document.getElementById(decodeURIComponent(link.hash.slice(1)))
    if (!goal || (!isWindow(scroller) && !scroller.contains(goal))) return
    click.preventDefault()
    history.pushState(history.state, '', link.hash)
    scrollTo(goal)
    // Keyboard and screen reader users carry on from the section, as with a normal jump.
    if (!goal.matches('a, button, input, select, textarea, [tabindex]')) goal.setAttribute('tabindex', '-1')
    goal.focus({ preventScroll: true })
  }

  if (!reduced) scroller.addEventListener('wheel', onWheel, { passive: false })
  scroller.addEventListener('scroll', onNative, { passive: true })
  if (anchors) box.addEventListener('click', onClick)

  const stop = () => {
    rest()
    box.style.scrollBehavior = behaviour
    scroller.removeEventListener('wheel', onWheel)
    scroller.removeEventListener('scroll', onNative)
    box.removeEventListener('click', onClick)
  }
  onRevert(stop)

  return {
    scrollTo,
    pause: () => {
      held = true
      rest()
      target = position
    },
    resume: () => {
      held = false
    },
    stop,
  }
}
