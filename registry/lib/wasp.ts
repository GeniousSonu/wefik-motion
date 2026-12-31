/**
 * WASP, the WEFIK Smooth Animation Programme. No dependencies.
 *
 * This file is the core: easing, tweens, timelines, staggering, entrances, hover and scopes.
 * Everything else is a file of its own, to be added when it is needed: wasp-scroll, wasp-motion (signature styles),
 * wasp-native, wasp-physics, wasp-gesture, wasp-text, wasp-svg, wasp-page, wasp-flow, wasp-budget and wasp-presets.
 *
 * Times are in seconds. When the visitor asks for reduced motion, animations jump to their end
 * state and loops stay still, unless an animation is marked `essential`.
 */

// Lets people and technology detectors see that a page runs on WASP, and which version. Nothing is sent anywhere.
;(globalThis as { WEFIK_WASP?: string }).WEFIK_WASP = '0.1.0'

export type EaseFn = ((t: number) => number) & {
  /** Seconds a spring needs to settle; used when no duration is given. */
  duration?: number
}

/** The same curve CSS draws for cubic-bezier(). */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number): EaseFn {
  const at = (t: number, a: number, b: number) => ((1 - 3 * b + 3 * a) * t + (3 * b - 6 * a)) * t * t + 3 * a * t
  return (x) => {
    if (x <= 0 || x >= 1) return x <= 0 ? 0 : 1
    // x rises steadily with t, so halving the gap always lands, whatever the handles are.
    let low = 0
    let high = 1
    for (let i = 0; i < 24; i++) {
      const middle = (low + high) / 2
      if (at(middle, x1, x2) < x) low = middle
      else high = middle
    }
    return at((low + high) / 2, y1, y2)
  }
}

/** A real damped spring as an easing curve. It carries the time it needs, so no duration has to be chosen. */
export function spring({ stiffness = 170, damping = 18, mass = 1 }: { stiffness?: number; damping?: number; mass?: number } = {}): EaseFn {
  const w0 = Math.sqrt(stiffness / mass)
  const zeta = damping / (2 * Math.sqrt(stiffness * mass))
  const position = (t: number) => {
    if (zeta < 1) {
      const wd = w0 * Math.sqrt(1 - zeta * zeta)
      return 1 - Math.exp(-zeta * w0 * t) * (Math.cos(wd * t) + ((zeta * w0) / wd) * Math.sin(wd * t))
    }
    if (zeta === 1) return 1 - Math.exp(-w0 * t) * (1 + w0 * t)
    const root = w0 * Math.sqrt(zeta * zeta - 1)
    const a = -zeta * w0 + root
    const b = -zeta * w0 - root
    return 1 - (b * Math.exp(a * t) - a * Math.exp(b * t)) / (b - a)
  }
  // The slowest part of the motion decides when it has visibly stopped.
  const decay = zeta < 1 ? zeta * w0 : zeta === 1 ? w0 * 0.75 : zeta * w0 - w0 * Math.sqrt(zeta * zeta - 1)
  const duration = Math.min(6.9 / decay, 10)
  return Object.assign((t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : position(t * duration)), { duration })
}

/** Moves in equal jumps, like a clock's second hand. */
export const steps =
  (count: number): EaseFn =>
  (t) =>
    t >= 1 ? 1 : Math.floor(Math.max(t, 0) * count) / count

function bounce(t: number): number {
  if (t < 1 / 2.75) return 7.5625 * t * t
  if (t < 2 / 2.75) return 7.5625 * (t -= 1.5 / 2.75) * t + 0.75
  if (t < 2.5 / 2.75) return 7.5625 * (t -= 2.25 / 2.75) * t + 0.9375
  return 7.5625 * (t -= 2.625 / 2.75) * t + 0.984375
}

export const eases = {
  linear: (t: number) => t,
  in: (t: number) => t ** 3,
  out: (t: number) => 1 - (1 - t) ** 3,
  inOut: (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
  inSine: (t: number) => 1 - Math.cos((t * Math.PI) / 2),
  outSine: (t: number) => Math.sin((t * Math.PI) / 2),
  inOutSine: (t: number) => -(Math.cos(Math.PI * t) - 1) / 2,
  inQuint: (t: number) => t ** 5,
  outQuint: (t: number) => 1 - (1 - t) ** 5,
  inOutQuint: (t: number) => (t < 0.5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2),
  inExpo: (t: number) => (t <= 0 ? 0 : 2 ** (10 * t - 10)),
  outExpo: (t: number) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t)),
  inOutExpo: (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 2 ** (20 * t - 10) / 2 : (2 - 2 ** (-20 * t + 10)) / 2),
  inBack: (t: number) => 2.70158 * t ** 3 - 1.70158 * t ** 2,
  outBack: (t: number) => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2,
  outElastic: (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 2 ** (-10 * t) * Math.sin(((t * 10 - 0.75) * 2 * Math.PI) / 3) + 1),
  outBounce: bounce,
  /** WASP's own curve: a sharp start and a long, soft landing. The default. */
  sting: cubicBezier(0.16, 1, 0.3, 1),
  /** Holds back, strikes past the mark, then settles. */
  strike: cubicBezier(0.6, -0.28, 0.2, 1.3),
} satisfies Record<string, EaseFn>

export type EaseName = keyof typeof eases
/** A name, a spring written as "spring(stiffness, damping)", the four numbers of a cubic-bezier, or any function from 0..1 to 0..1. */
export type Ease = EaseName | `spring(${number}, ${number})` | readonly [number, number, number, number] | EaseFn

export function toEase(ease: Ease = 'sting'): EaseFn {
  if (typeof ease === 'function') return ease
  if (typeof ease !== 'string') return cubicBezier(...ease)
  const [, stiffness, damping] = /^spring\(([\d.]+)[, ]+([\d.]+)\)$/.exec(ease) ?? []
  return stiffness ? spring({ stiffness: +stiffness, damping: +damping }) : (eases[ease as EaseName] ?? eases.sting)
}

/** Writes any curve as a CSS linear() easing, so springs and bounces also work in stylesheets and the Web Animations API. */
export function toLinear(ease: Ease, points = 32): string {
  const curve = toEase(ease)
  return `linear(${Array.from({ length: points + 1 }, (_, i) => Number(curve(i / points).toFixed(4))).join(', ')})`
}

/** Where the engine's other files listen in: wasp-budget sets `share`, and wasp-time `tween`. */
export const hooks: {
  /** Asked at the start of every frame what share of it decorative motion gets. */
  share: (now: number) => number
  /** Told about every animation and step as it is made. */
  tween?: (made: Tween, vars: Vars, options: TweenOptions) => void
  /** What configure({ speed }) was last given. */
  speed: number
} = { share: () => 1, speed: 1 }

type Tick = (delta: number, real: number) => void
const ticks = new Set<Tick>()
const extras = new Set<Tick>()
/** How much of each frame's time decorative motion gets: 1 is all of it, 0 rests, and less than 0 leaves out this frame. */
let share = 1
let frame = 0
let last = 0

function loop(now: number) {
  // After a hitch or a hidden tab, carry on from where things were instead of leaping ahead.
  const delta = last ? Math.min(Math.max(now - last, 0) / 1000, 0.1) : 1 / 60
  last = now
  frame = 0
  share = hooks.share(now)
  for (const tick of [...ticks]) {
    const part = share !== 1 && extras.has(tick) ? share : 1
    if (part > 0 && ticks.has(tick)) tick(delta * hooks.speed * part, delta * part)
  }
  if (!ticks.size) last = 0
  else if (!frame) frame = requestAnimationFrame(loop)
}

/** onFrame for the engine's own files, which stop it themselves. */
export function everyFrame(tick: Tick, decorative = false): () => void {
  ticks.add(tick)
  if (decorative) extras.add(tick)
  if (!frame) frame = requestAnimationFrame(loop)
  return () => {
    ticks.delete(tick)
    extras.delete(tick)
    if (!ticks.size && frame) {
      cancelAnimationFrame(frame)
      frame = 0
      last = 0
    }
  }
}

/** Runs a function every frame with the seconds since the last one, and the seconds as they were before configure({ speed }) changed them. All of WASP shares this one frame loop. `decorative` lets wasp-budget rest it. Ends with the scope it was made in, or with the stop function it returns. */
export function onFrame(tick: Tick, decorative?: boolean): () => void {
  const stop = everyFrame(tick, decorative)
  onRevert(stop)
  return stop
}

let mode: 'auto' | 'on' | 'off' = 'auto'

/**
 * Settings for the whole page. `motion` is "auto" (as the visitor's system asks), "off" (nothing moves) or "on" (always
 * moves; for tools and tests). `speed` slows everything down or hurries it up, to look closely.
 */
export function configure(settings: { motion?: 'auto' | 'on' | 'off'; speed?: number }) {
  mode = settings.motion ?? mode
  hooks.speed = settings.speed ?? hooks.speed
}

/** How many animations, springs and trailing scrolls are running at this moment. For developer tools. */
export const activity = () => ticks.size

/** True when things should be shown finished and not moving. */
export const prefersReducedMotion = () => (mode === 'auto' ? typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches : mode === 'off')

export interface Scope {
  /** Stops everything made inside and puts back the styles it changed. */
  revert: () => void
  /** Adds to the scope later, for example from an event handler. */
  run: <T>(setup: () => T) => T
}

interface OpenScope {
  root: ParentNode
  cleanups: (() => void)[]
}
let current: OpenScope | null = null

/** Hands a cleanup to the scope being set up, if there is one. */
export function onRevert(cleanup: () => void) {
  current?.cleanups.push(cleanup)
}

/**
 * Collects everything created inside `setup`, so one call undoes it all. Selectors inside look only within `root`.
 * `setup` may return a cleanup of its own.
 */
export function scope(setup: () => void | (() => void), root: ParentNode = document): Scope {
  const mine: OpenScope = { root, cleanups: [] }
  const run = <T>(work: () => T): T => {
    const before = current
    current = mine
    try {
      return work()
    } finally {
      current = before
    }
  }
  const own = run(setup)
  if (own) mine.cleanups.push(own)
  // Newest first, so styles are put back in the opposite order to how they were changed.
  const revert = () => mine.cleanups.splice(0).reverse().forEach((cleanup) => cleanup())
  onRevert(revert)
  return { revert, run }
}

/** Runs each setup only while its media query matches, and reverts it when it stops matching. */
export function responsive(queries: Record<string, () => void | (() => void)>): () => void {
  const root = current?.root ?? document
  const stops = Object.entries(queries).map(([query, setup]) => {
    const list = matchMedia(query)
    let live: Scope | null = null
    const read = () => {
      if (list.matches && !live) live = scope(setup, root)
      else if (!list.matches) {
        live?.revert()
        live = null
      }
    }
    read()
    list.addEventListener('change', read)
    return () => {
      list.removeEventListener('change', read)
      live?.revert()
    }
  })
  const stop = () => stops.forEach((each) => each())
  onRevert(stop)
  return stop
}

export type Target = string | Element | object | ArrayLike<Element | object> | null | undefined

const isElement = (value: unknown): value is HTMLElement => typeof Element !== 'undefined' && value instanceof Element

export function toTargets(target: Target): (Element | object)[] {
  if (!target) return []
  if (typeof target === 'string') return [...(current?.root ?? document).querySelectorAll(target)]
  if (isElement(target)) return [target]
  if (typeof (target as ArrayLike<object>).length === 'number') return Array.from(target as ArrayLike<Element | object>).filter(Boolean)
  return [target]
}

/** Parts of `transform` that can be animated one by one, in the order they are written, with the value each has when nothing is set. */
const transforms = { perspective: 0, x: 0, y: 0, z: 0, rotateX: 0, rotateY: 0, rotate: 0, skewX: 0, skewY: 0, scale: 1, scaleX: 1, scaleY: 1 }
type TransformKey = keyof typeof transforms
const unitless = new Set(['opacity', 'zIndex', 'fontWeight', 'lineHeight', 'flexGrow', 'flexShrink', 'order', 'fillOpacity', 'strokeOpacity', 'strokeMiterlimit'])
const colours = /color|^fill$|^stroke$/i

type Parts = Partial<Record<TransformKey, string>>
const parts = new WeakMap<Element, Parts>()

/** What the element is already doing, so a tween starts from where it stands and not from zero. */
function partsOf(element: HTMLElement): Parts {
  const known = parts.get(element)
  if (known) return known
  const found: Parts = {}
  const matrix = /^matrix\((.+)\)$/.exec(getComputedStyle(element).transform)?.[1].split(',').map(Number)
  if (matrix) {
    const [a, b, c, d, x, y] = matrix
    const scaleX = Math.hypot(a, b)
    const scaleY = scaleX ? (a * d - b * c) / scaleX : 1
    if (x) found.x = `${x}px`
    if (y) found.y = `${y}px`
    if (b) found.rotate = `${(Math.atan2(b, a) * 180) / Math.PI}deg`
    // An even scale is read as `scale`, or animating that would come on top of it.
    if (Math.abs(scaleX - scaleY) < 1e-4) {
      if (Math.abs(scaleX - 1) > 1e-4) found.scale = String(round(scaleX))
    } else Object.assign(found, { scaleX: String(scaleX), scaleY: String(scaleY) })
  }
  parts.set(element, found)
  return found
}

/** Those after perspective, x, y and z. */
const turns = Object.keys(transforms).slice(4) as TransformKey[]
function writeTransform(element: HTMLElement, value: Parts) {
  let out = value.perspective ? `perspective(${value.perspective}) ` : ''
  if (value.x || value.y || value.z) out += `translate3d(${value.x ?? '0px'}, ${value.y ?? '0px'}, ${value.z ?? '0px'}) `
  for (const key of turns) if (value[key] !== undefined) out += `${key}(${value[key]}) `
  element.style.transform = out.trimEnd()
}

const number = /-?\d*\.?\d+(?:e-?\d+)?/gi
const single = /^(-?\d*\.?\d+(?:e-?\d+)?)([a-z%]*)$/i
const round = (value: number) => Math.round(value * 1e4) / 1e4

/** What a filter or clip counts as when nothing is set: the same shape as the other end, with no effect. */
const neutral = (shape: string) => shape.replace(/([a-z-]+)\(([^()]*)\)/gi, (_, name: string, inner: string) => `${name}(${inner.replace(number, /brightness|contrast|saturate|opacity/.test(name) ? '1' : '0')})`)

/** A function that gives the CSS value part of the way between two others. */
export function mix(from: string, to: string, colour = false): (progress: number) => string {
  if (from === to) return () => to
  if (colour) return (p) => (p <= 0 ? from : p >= 1 ? to : `color-mix(in oklab, ${from} ${round(100 - p * 100)}%, ${to})`)
  const a = single.exec(from)
  const b = single.exec(to)
  if (a && b) {
    const start = Number(a[1])
    const end = Number(b[1])
    // Zero fits any unit, so it takes the other side's.
    if (a[2] === b[2] || !start || !end) {
      const unit = end ? b[2] : a[2] || b[2]
      return (p) => `${round(start + (end - start) * p)}${unit}`
    }
    return (p) => (p === 1 ? to : `calc(${from} * ${round(1 - p)} + ${to} * ${round(p)})`)
  }
  if (from === 'none' && to.includes('(')) from = neutral(to)
  if (to === 'none' && from.includes('(')) {
    const rest = mix(from, neutral(from))
    return (p) => (p >= 1 ? 'none' : rest(p))
  }
  const starts = from.match(number)
  const ends = to.match(number)
  if (starts && ends && from.replace(number, '#') === to.replace(number, '#')) {
    return (p) => {
      let index = 0
      return to.replace(number, () => {
        const start = Number(starts[index])
        return String(round(start + (Number(ends[index++]) - start) * p))
      })
    }
  }
  // Two shapes with nothing in common, such as "none" and "block": swap halfway.
  return (p) => (p < 0.5 ? from : to)
}

export type Value = number | string
/** Values to pass through. The first is where it starts; null stands for wherever it is now, so [40, null] comes from 40 and [null, 40] is the same as 40. */
export type Stops = readonly (Value | null)[]
/** The value to reach, or a list to pass through. A function gets the target's index. */
export type Vars = Record<string, Value | Stops | ((index: number, target: Element | object) => Value | Stops)>

export const withUnit = (key: string, value: Value): string => {
  if (typeof value === 'string') return value
  // Turning and skewing are in degrees, scaling has no unit, and the rest is a length.
  if (key in transforms) return value + (/^rot|^sk/.test(key) ? 'deg' : /^sc/.test(key) ? '' : 'px')
  return key.startsWith('--') || unitless.has(key) ? String(value) : `${value}px`
}

const cssNames: Record<string, string> = {}
const kebab = (key: string) => (cssNames[key] ??= key.startsWith('--') ? key : key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`))

/** What a property is now, in the form animations use. */
export function read(target: Element | object, key: string): Value {
  if (!isElement(target)) return (target as Record<string, number>)[key] ?? 0
  if (key in transforms) return partsOf(target)[key as TransformKey] ?? withUnit(key, transforms[key as TransformKey])
  return target.style.getPropertyValue(kebab(key)) || getComputedStyle(target).getPropertyValue(kebab(key)).trim() || (key === 'opacity' ? '1' : '0')
}

/** Sets one property, with parts of `transform` kept apart from each other. */
export function write(target: Element | object, key: string, value: string) {
  if (!isElement(target)) {
    const plain = Number(value)
    ;(target as Record<string, unknown>)[key] = Number.isNaN(plain) ? value : plain
  } else if (key in transforms) {
    const now = partsOf(target)
    now[key as TransformKey] = value
    writeTransform(target, now)
  } else target.style.setProperty(kebab(key), value)
}

/** Notes what one property is, and returns a function that puts it back. */
export function keep(item: Element | object, key: string): () => void {
  if (!isElement(item)) {
    const value = (item as Record<string, unknown>)[key]
    return () => void ((item as Record<string, unknown>)[key] = value)
  }
  const name = key in transforms ? 'transform' : kebab(key)
  const value = item.style.getPropertyValue(name)
  return () => {
    if (name === 'transform') parts.delete(item)
    if (value) item.style.setProperty(name, value)
    else item.style.removeProperty(name)
  }
}

export interface PlayOptions {
  /** Extra runs after the first. Infinity loops until stopped. */
  repeat?: number
  /** Every other run goes backwards. */
  yoyo?: boolean
  /** Seconds to wait first. */
  delay?: number
  /** False makes it wait for play(). */
  autoplay?: boolean
  /** Plays even when the visitor asks for reduced motion. Only for motion that carries meaning. */
  essential?: boolean
  /** Only there for looks. With wasp-budget running, it makes way when frames come late. */
  decorative?: boolean
  /** Runs when it begins to move. */
  onStart?: () => void
  /** Runs on every frame, with the progress from 0 to 1. */
  onUpdate?: (progress: number) => void
  /** Runs when it reaches the end. */
  onComplete?: () => void
}

export interface Playable {
  /** Seconds from start to end, waiting and repeats included. */
  readonly duration: number
  /** Where the playhead is, in seconds. */
  readonly time: number
  /** True while it is moving. */
  readonly playing: boolean
  /** Goes on from where it is. */
  play: () => Playable
  /** Holds it where it is. */
  pause: () => Playable
  /** Turns round and plays the other way. */
  reverse: () => Playable
  /** Plays from the beginning. */
  restart: () => Playable
  /** Jumps to a moment, in seconds. */
  seek: (time: number) => Playable
  /** Reads how far along it is, or with a number from 0 to 1, moves it there. */
  progress: { (): number; (value: number): Playable }
  /** 2 is double speed, 0.5 is half. */
  speed: (rate: number) => Playable
  /** Stops for good and leaves things where they are. */
  stop: () => void
  /** Stops and puts back the styles it changed. */
  revert: () => void
  /** Settles when it reaches the end or is stopped. */
  readonly finished: Promise<void>
}

/** Draws one moment. `forward` is false while moving back; a negative time means "before it began". */
type Draw = (time: number, forward: boolean) => void

function player(length: number, draw: Draw, undo: () => void, options: PlayOptions): Playable {
  const { repeat = 0, yoyo = false, delay = 0, autoplay = true, essential = false, decorative = false } = options
  const span = length ? length * (repeat + 1) : 0
  const total = delay + span
  let time = 0
  let rate = 1
  let direction = 1
  let run = 0
  let shown = 0
  let begun = false
  let dead = false
  let stopFrame: (() => void) | null = null
  let settle = () => {}
  const finished = new Promise<void>((resolve) => (settle = resolve))

  const place = (next: number) => {
    const wasWaiting = time < delay
    time = Math.min(Math.max(next, 0), total)
    const local = time - delay
    if (local < 0) {
      // Rewinding into the wait still has to show the first frame.
      if (!wasWaiting) draw((shown = 0), false)
      return
    }
    const nowRun = length ? Math.min(Math.floor(local / length), repeat) : 0
    const within = length ? Math.min(local - nowRun * length, length) : 0
    const at = yoyo && nowRun % 2 ? length - within : within
    // A new lap starts from a clean slate, so staggered targets do not wait at the finish line.
    if (nowRun > run && !yoyo) draw(-1e-6, false)
    draw(at, nowRun !== run && !yoyo ? nowRun > run : at >= shown)
    run = nowRun
    shown = at
    options.onUpdate?.(Number.isFinite(span) ? (span ? local / span : 1) : within / length)
  }

  const halt = () => {
    stopFrame?.()
    stopFrame = null
  }

  const tick: Tick = (delta) => {
    if (!begun && direction > 0) {
      begun = true
      options.onStart?.()
    }
    // No time for extras: this one has an end, so it goes there. A loop is not called at all.
    place(time + (decorative && !essential && !share && hooks.speed ? 1e9 : delta) * rate * direction)
    if (direction > 0 && time >= total) {
      halt()
      options.onComplete?.()
      settle()
    } else if (direction < 0 && time <= 0) {
      halt()
      begun = false
    }
  }

  const go = (way: number) => {
    if (dead) return self
    direction = way
    if (!essential && prefersReducedMotion()) {
      halt()
      // A loop has no end to show, so it rests on its first frame.
      if (way < 0) place(0)
      else if (total === Infinity) place(delay)
      else {
        place(total)
        queueMicrotask(() => {
          if (dead) return
          options.onStart?.()
          options.onComplete?.()
          settle()
        })
      }
    } else if (!stopFrame && (way > 0 ? time < total || !total : time > 0)) stopFrame = everyFrame(tick, decorative && !essential && total === Infinity)
    return self
  }

  const self: Playable = {
    duration: total,
    get time() {
      return time
    },
    get playing() {
      return Boolean(stopFrame)
    },
    play: () => go(1),
    pause: () => {
      halt()
      return self
    },
    reverse: () => go(-1),
    restart: () => {
      halt()
      begun = false
      place(0)
      return go(1)
    },
    seek: (value) => {
      if (!dead) place(value)
      return self
    },
    progress: ((value?: number) => {
      const whole = total === Infinity ? delay + length : total
      if (value === undefined) return whole ? Math.min(time / whole, 1) : 1
      return self.seek(value * whole)
    }) as Playable['progress'],
    speed: (value) => {
      rate = Math.max(value, 0)
      return self
    },
    stop: () => {
      halt()
      dead = true
      settle()
    },
    revert: () => {
      self.stop()
      undo()
    },
    finished,
  }
  onRevert(self.revert)
  if (autoplay) go(1)
  return self
}

export interface StaggerOptions {
  /** Who goes first. A number is an index. */
  from?: 'start' | 'end' | 'center' | 'edges' | 'random' | number
  /** Columns in a grid, so the delay spreads as a ripple over two directions. */
  columns?: number
}
export type Stagger = (index: number, count: number) => number

/** Delays each target a little after the one before. */
export function stagger(each: number, { from = 'start', columns }: StaggerOptions = {}): Stagger {
  const shuffled: number[] = []
  return (index, count) => {
    if (from === 'random') {
      if (shuffled.length !== count) {
        shuffled.length = 0
        for (let i = 0; i < count; i++) shuffled.splice(Math.floor(Math.random() * (i + 1)), 0, i)
      }
      return shuffled[index] * each
    }
    if (columns) {
      const right = Math.min(columns, count) - 1
      const bottom = Math.ceil(count / columns) - 1
      const origin = typeof from === 'number' ? [from % columns, Math.floor(from / columns)] : from === 'end' ? [right, bottom] : from === 'start' ? [0, 0] : [right / 2, bottom / 2]
      const far = Math.hypot((index % columns) - origin[0], Math.floor(index / columns) - origin[1])
      return (from === 'edges' ? Math.hypot(...origin) - far : far) * each
    }
    if (typeof from === 'number') return Math.abs(index - from) * each
    if (from === 'end') return (count - 1 - index) * each
    const middle = (count - 1) / 2
    if (from === 'center') return Math.abs(index - middle) * each
    if (from === 'edges') return (middle - Math.abs(index - middle)) * each
    return index * each
  }
}

export interface TweenOptions extends PlayOptions {
  /** Seconds. A spring brings its own. */
  duration?: number
  /** How it speeds up and slows down. */
  ease?: Ease
  /** Seconds between targets, or the result of stagger(). */
  stagger?: number | Stagger
}

interface Tween {
  length: number
  draw: Draw
  undo: () => void
  /** Shows the opening value of everything that names one. */
  prime: (skip?: (target: object, key: string) => boolean) => void
  targets: (Element | object)[]
}

function tween(target: Target, vars: Vars, options: TweenOptions): Tween {
  const targets = toTargets(target)
  const ease = toEase(options.ease)
  const each = options.duration ?? (typeof options.ease === 'function' && options.ease.duration ? options.ease.duration : 0.8)
  const spread = typeof options.stagger === 'number' ? stagger(options.stagger) : options.stagger
  const offsets = targets.map((_, index) => spread?.(index, targets.length) ?? 0)
  const kept = new Map<string, () => void>()
  const tracks: ({ key: string; at: (progress: number) => string }[] | undefined)[] = []

  // Asked once per target, so a function that picks at random keeps its answer.
  const lists = targets.map((item, index) =>
    Object.entries(vars).map(([key, given]) => {
      const value = typeof given === 'function' ? given(index, item) : given
      return [key, (Array.isArray(value) && value.length > 1 ? [...value] : [null, ...(Array.isArray(value) ? value : [value])]) as (Value | null)[]] as const
    }),
  )

  const remember = (index: number, key: string) => {
    const name = `${index} ${isElement(targets[index]) && key in transforms ? 'transform' : key}`
    if (!kept.has(name)) kept.set(name, keep(targets[index], key))
  }

  // Worked out when a target first moves, so it starts from wherever earlier animations left it.
  const build = (index: number) => {
    const item = targets[index]
    return lists[index].map(([key, list]) => {
      const values = list.map((stop) => {
        const value = stop ?? read(item, key)
        return isElement(item) ? withUnit(key, value) : String(value)
      })
      remember(index, key)
      const spans = values.slice(1).map((to, i) => mix(values[i], to, colours.test(key) && !key.startsWith('--')))
      return {
        key,
        at: (progress: number) => {
          const scaled = progress * spans.length
          const span = Math.min(Math.max(Math.floor(scaled), 0), spans.length - 1)
          return spans[span](scaled - span)
        },
      }
    })
  }

  // Everything is read before anything is written: in turns, the browser would work out the page's styles again for each target.
  const made: Tween = {
    targets,
    length: each + Math.max(0, ...offsets),
    prime: (skip) => {
      const writes: (() => void)[] = []
      targets.forEach((item, index) => {
        for (const [key, list] of lists[index]) {
          const first = list[0]
          if (first === null || skip?.(item, key)) continue
          remember(index, key)
          // "Where it is now" is what it was before the opening value covers it.
          const now = read(item, key)
          list.forEach((stop, at) => (list[at] = stop ?? now))
          writes.push(() => write(item, key, isElement(item) ? withUnit(key, first) : String(first)))
        }
      })
      writes.forEach((each) => each())
    },
    draw: (time, forward) => {
      // Those that start later, or in another order, are read when their turn comes.
      if (tracks.length < targets.length) targets.forEach((_, index) => time < offsets[index] || (tracks[index] ??= build(index)))
      targets.forEach((item, index) => {
        const local = time - offsets[index]
        // Not its turn yet: leave it to whatever comes before.
        if (local < 0 && (forward || !tracks[index])) return
        const made = (tracks[index] ??= build(index))
        const progress = each ? Math.min(Math.max(local / each, 0), 1) : local >= 0 ? 1 : 0
        const eased = progress === 0 || progress === 1 ? progress : ease(progress)
        // The parts of a transform are one property to the browser, so they are written in one go.
        let moved: Parts | undefined
        for (const { key, at } of made) {
          if (key in transforms && isElement(item)) (moved ??= partsOf(item))[key as TransformKey] = at(eased)
          else write(item, key, at(eased))
        }
        if (moved) writeTransform(item as HTMLElement, moved)
      })
    },
    undo: () => {
      kept.forEach((restore) => restore())
      kept.clear()
      tracks.length = 0
    },
  }
  hooks.tween?.(made, vars, options)
  return made
}

/**
 * Animates elements, or the numbers in a plain object.
 *
 *     animate('.card', { opacity: [0, 1], y: [40, 0] }, { stagger: 0.08 })
 *
 * One value is where to go; a list starts at its first entry. x, y, scale, rotate and friends can be animated apart.
 */
export function animate(target: Target, vars: Vars, options: TweenOptions = {}): Playable {
  const made = tween(target, vars, options)
  made.prime()
  return player(made.length, made.draw, made.undo, options)
}

/** Applies values at once. */
export function set(target: Target, vars: Vars): Playable {
  const made = tween(target, vars, { duration: 0 })
  made.draw(0, true)
  return player(0, made.draw, made.undo, { autoplay: false })
}

/**
 * When a step begins. A number is a time. '>' is the end of the step before and '<' is its start, each with an
 * optional offset ('<0.2', '>-0.1'). '+=0.3' and '-=0.3' count from the end so far. A label can take an offset too ('intro+=0.5').
 */
export type At = number | string

export interface StepOptions extends Pick<TweenOptions, 'duration' | 'ease' | 'stagger' | 'repeat' | 'yoyo'> {
  /** When it starts, if not after the step before. */
  at?: At
}

export interface TimelineOptions extends PlayOptions {
  /** Used by every step that does not say otherwise. */
  defaults?: Pick<TweenOptions, 'duration' | 'ease' | 'stagger'>
}

export interface Timeline extends Playable {
  /** Adds a step that moves something. */
  to: (target: Target, vars: Vars, options?: StepOptions) => Timeline
  /** Adds a moment where values are applied at once. */
  set: (target: Target, vars: Vars, options?: { at?: At }) => Timeline
  /** Runs a function as the playhead passes it going forwards. */
  call: (work: () => void, options?: { at?: At }) => Timeline
  /** Names a moment, for later steps to line up with. */
  label: (name: string, options?: { at?: At }) => Timeline
}

/** Lines steps up one after another. It starts by itself once the steps are written, unless `autoplay` is false. */
export function timeline(options: TimelineOptions = {}): Timeline {
  const items: { start: number; length: number; draw: Draw; undo: () => void; entered: boolean }[] = []
  const labels = new Map<string, number>()
  const claimed = new Map<object, Set<string>>()
  let length = 0
  let previous = { start: 0, end: 0 }
  let touched = false
  let made: Playable | null = null

  const resolve = (at: At = '>'): number => {
    if (typeof at === 'number') return Math.max(at, 0)
    const [, name = '', sign, amount = '0'] = /^([<>]|.*?)(?:([+-])=|(?=-?[\d.]+$))?(-?[\d.]+)?$/.exec(at) ?? []
    const base = name === '<' ? previous.start : name === '>' ? previous.end : name ? labels.get(name) : sign ? length : 0
    if (base === undefined) throw new Error(`WASP timeline: there is no label called "${name}"`)
    return Math.max(base + (sign === '-' ? -1 : 1) * Number(amount), 0)
  }

  const undo = () => [...items].reverse().forEach((item) => item.undo())

  const draw: Draw = (time, forward) => {
    // Forwards the latest step has the last word; backwards the earliest does.
    for (const item of forward ? items : [...items].reverse()) {
      const local = time - item.start
      if (local < 0 && (forward || !item.entered)) continue
      item.draw(Math.min(local, item.length), forward)
      item.entered = local >= 0
    }
  }

  // The length is only known once every step is written, so the player is made on first use.
  const live = () => {
    touched = true
    if (!made) {
      // It belongs to the scope the timeline was written in, not to the one that happens to use it first.
      const using = current
      current = null
      made = player(length, draw, undo, { ...options, autoplay: false })
      current = using
    }
    return made
  }

  const add = (step: Pick<Tween, 'draw' | 'undo' | 'length'>, at?: At) => {
    if (made) throw new Error('WASP timeline: write every step before playing it')
    const start = resolve(at)
    items.push({ start, length: step.length, draw: step.draw, undo: step.undo, entered: false })
    // In order of time, and in the order written where two start together.
    items.sort((a, b) => a.start - b.start)
    previous = { start, end: start + step.length }
    length = Math.max(length, previous.end)
    return self
  }

  const keysOf = (item: object) => {
    if (!claimed.has(item)) claimed.set(item, new Set())
    return claimed.get(item)!
  }

  const control = (name: 'play' | 'pause' | 'reverse' | 'restart' | 'seek' | 'speed') => (value?: number) => {
    live()[name](value!)
    return self
  }

  const self: Timeline = {
    to: (target, vars, { at, repeat = 0, yoyo = false, ...rest } = {}) => {
      const step = tween(target, vars, { ...options.defaults, ...rest })
      // Only the first step to use a property may show its opening value early.
      step.prime((item, key) => keysOf(item).has(key))
      for (const item of step.targets) for (const key of Object.keys(vars)) keysOf(item).add(key)
      // Inside a timeline a step must end, so an endless one runs once.
      const runs = Number.isFinite(repeat) ? repeat + 1 : 1
      if (runs === 1) return add(step, at)
      let run = 0
      return add(
        {
          length: step.length * runs,
          undo: step.undo,
          draw: (time, forward) => {
            const now = Math.min(Math.max(Math.floor(time / step.length), 0), runs - 1)
            const within = Math.min(time - now * step.length, step.length)
            if (now > run && !yoyo) step.draw(-1e-6, false)
            step.draw(yoyo && now % 2 ? step.length - within : within, yoyo && now % 2 ? !forward : forward)
            run = now
          },
        },
        at,
      )
    },
    set: (target, vars, step = {}) => add(tween(target, vars, { duration: 0 }), step.at),
    call: (work, step = {}) => {
      let done = false
      return add(
        {
          length: 0,
          undo: () => {},
          draw: (time, forward) => {
            if (time < 0) done = false
            else if (forward && !done) {
              done = true
              work()
            }
          },
        },
        step.at,
      )
    },
    label: (name, step = {}) => {
      labels.set(name, resolve(step.at))
      return self
    },
    get duration() {
      return (options.delay ?? 0) + (length ? length * ((options.repeat ?? 0) + 1) : 0)
    },
    get time() {
      return made?.time ?? 0
    },
    get playing() {
      return made?.playing ?? false
    },
    get finished() {
      return made ? made.finished : Promise.resolve().then(() => live().finished)
    },
    play: control('play'),
    pause: control('pause'),
    reverse: control('reverse'),
    restart: control('restart'),
    seek: control('seek'),
    progress: ((value?: number) => {
      if (value === undefined) return made?.progress() ?? 0
      live().progress(value)
      return self
    }) as Playable['progress'],
    speed: control('speed'),
    stop: () => live().stop(),
    revert: () => live().revert(),
  }
  onRevert(self.revert)
  if (options.autoplay !== false) queueMicrotask(() => !touched && self.play())
  return self
}

/** Ready-made entrances. Each is plain values, so it can be spread and changed: { ...entrances.rise, y: [80, 0] }. */
export const entrances = {
  fade: { opacity: [0, 1] },
  rise: { opacity: [0, 1], y: [32, 0] },
  drop: { opacity: [0, 1], y: [-32, 0] },
  slideLeft: { opacity: [0, 1], x: [48, 0] },
  slideRight: { opacity: [0, 1], x: [-48, 0] },
  zoom: { opacity: [0, 1], scale: [0.86, 1] },
  settle: { opacity: [0, 1], scale: [1.12, 1] },
  focus: { opacity: [0, 1], filter: ['blur(14px)', 'blur(0px)'] },
  swing: { opacity: [0, 1], perspective: [800, 800], rotateX: [-50, 0], y: [24, 0] },
  turn: { opacity: [0, 1], perspective: [900, 900], rotateY: [55, 0] },
  tilt: { opacity: [0, 1], rotate: [-6, 0], y: [28, 0] },
  skew: { opacity: [0, 1], skewY: [7, 0], y: [40, 0] },
  wipe: { clipPath: ['inset(0% 100% 0% 0%)', 'inset(0% 0% 0% 0%)'] },
  unveil: { clipPath: ['inset(100% 0% 0% 0%)', 'inset(0% 0% 0% 0%)'], y: [24, 0] },
} as const satisfies Record<string, Vars>

export type EntranceName = keyof typeof entrances

const valuesOf = (preset: EntranceName | Vars): Vars => (typeof preset === 'string' ? entrances[preset] : preset)

/** Brings elements in with a preset, or with your own values. */
export const enter = (target: Target, preset: EntranceName | Vars = 'rise', options?: TweenOptions) => animate(target, valuesOf(preset), options)

/** Takes elements out: the entrance, played backwards. */
export function exit(target: Target, preset: EntranceName | Vars = 'rise', options: TweenOptions = {}) {
  const away = Object.fromEntries(Object.entries(valuesOf(preset)).map(([key, value]) => [key, Array.isArray(value) ? [...value].reverse() : value]))
  return animate(target, away, { duration: 0.4, ease: 'in', ...options })
}

/** Plays while the mouse is over an element or it has keyboard focus, and plays back after. Touch is left alone. Returns a stop function. */
export function hover(target: Target, vars: Vars, options: Omit<TweenOptions, 'autoplay' | 'repeat'> = {}): () => void {
  const stops = toTargets(target)
    .filter(isElement)
    .map((element) => {
      const motion = animate(element, vars, { duration: 0.35, ...options, autoplay: false })
      let over = false
      let focused = false
      const update = () => void (over || focused ? motion.play() : motion.reverse())
      const listeners: Record<string, (event: Event) => void> = {
        pointerenter: (event) => {
          over = (event as PointerEvent).pointerType !== 'touch'
          update()
        },
        pointerleave: () => {
          over = false
          update()
        },
        focusin: (event) => {
          focused = (event.target as Element).matches(':focus-visible')
          update()
        },
        focusout: () => {
          focused = false
          update()
        },
      }
      for (const [name, listener] of Object.entries(listeners)) element.addEventListener(name, listener)
      return () => {
        for (const [name, listener] of Object.entries(listeners)) element.removeEventListener(name, listener)
        motion.revert()
      }
    })
  const stop = () => stops.forEach((each) => each())
  onRevert(stop)
  return stop
}
