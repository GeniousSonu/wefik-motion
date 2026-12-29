/**
 * WASP native: hands an animation to the browser (Web Animations API), so it keeps running while the page's own
 * script is busy. For finite entrances and loops of transform, opacity, filter and clip-path. For timelines,
 * springs that change their mind, and anything read frame by frame, use animate().
 */
import { onRevert, prefersReducedMotion, read, stagger as spread, toEase, toLinear, toTargets, withUnit, type Playable, type Target, type TweenOptions, type Vars } from '@/lib/wefik/wasp'
import { onScroll } from '@/lib/wefik/wasp-scroll'

const order = ['perspective', 'x', 'y', 'z', 'rotateX', 'rotateY', 'rotate', 'skewX', 'skewY', 'scale', 'scaleX', 'scaleY']
const names: Record<string, string> = { x: 'translateX', y: 'translateY', z: 'translateZ' }

/** Turns WASP values into keyframes: the parts of `transform` are joined into one property, as the browser needs. */
export function toKeyframes(element: Element, vars: Vars, index = 0): PropertyIndexedKeyframes {
  const lists = Object.entries(vars).map(([key, given]) => {
    const value = typeof given === 'function' ? given(index, element) : given
    const list = Array.isArray(value) && value.length > 1 ? value : [null, ...(Array.isArray(value) ? value : [value])]
    return [key, list.map((stop) => withUnit(key, stop ?? read(element, key)))] as const
  })
  const frames: Record<string, string[]> = {}
  const moves = lists.filter(([key]) => order.includes(key)).sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0]))
  if (moves.length) {
    const count = Math.max(...moves.map(([, list]) => list.length))
    // Shorter lists are stretched over the longest, so every part has a value at every stop.
    frames.transform = Array.from({ length: count }, (_, at) => moves.map(([key, list]) => `${names[key] ?? key}(${list[Math.round((at / (count - 1)) * (list.length - 1))]})`).join(' '))
  }
  for (const [key, list] of lists) if (!order.includes(key)) frames[key] = list
  return frames
}

export interface NativeOptions extends Omit<TweenOptions, 'onUpdate' | 'decorative'> {
  /** Tie it to an element's way through the view instead of to time, off the main thread where the browser can. */
  scroll?: Element
}

export function animateNative(target: Target, vars: Vars, { duration, ease, delay = 0, stagger, repeat = 0, yoyo = false, autoplay = true, essential = false, scroll, onStart, onComplete }: NativeOptions = {}): Playable {
  const elements = toTargets(target).filter((item): item is HTMLElement => item instanceof Element)
  const curve = toEase(ease)
  const seconds = duration ?? curve.duration ?? 0.8
  const each = typeof stagger === 'number' ? spread(stagger) : stagger
  const still = !essential && prefersReducedMotion()
  const View = (globalThis as { ViewTimeline?: new (options: { subject: Element; axis: string }) => AnimationTimeline }).ViewTimeline
  const timeline = scroll && View && !still ? new View({ subject: scroll, axis: 'block' }) : undefined

  const runs = elements.map((element, index) => {
    const wait = each?.(index, elements.length) ?? 0
    const animation = element.animate(toKeyframes(element, vars, index), {
      ...(timeline ? { duration: 'auto' as unknown as number } : { duration: seconds * 1000, delay: (delay + wait) * 1000, iterations: repeat + 1 }),
      direction: yoyo ? 'alternate' : 'normal',
      // Browsers before linear() get a plain ease-out: a curve they cannot read would stop the animation altogether.
      easing: globalThis.CSS?.supports?.('transition-timing-function', 'linear(0, 1)') === false ? 'cubic-bezier(0.22, 1, 0.36, 1)' : toLinear(curve, 40),
      fill: 'both',
      ...(timeline && { timeline }),
    })
    if (!autoplay || still) animation.pause()
    return animation
  })
  const total = delay + seconds * (repeat + 1) + Math.max(0, ...elements.map((_, index) => each?.(index, elements.length) ?? 0))
  const seek = (time: number) => runs.forEach((run) => (run.currentTime = time * 1000))
  let direction = 1
  let rate = 1
  if (autoplay && !timeline) queueMicrotask(() => onStart?.())
  if (still) seek(Number.isFinite(total) ? total : 0)

  const finished = Promise.all(runs.map((run) => (still ? undefined : run.finished.catch(() => {})))).then(() => {
    if (direction > 0) onComplete?.()
  })
  const each_ = (work: (run: Animation) => void) => {
    if (!still) runs.forEach(work)
    return self
  }
  const self: Playable = {
    duration: total,
    get time() {
      return Math.max(0, ...runs.map((run) => Number(run.currentTime ?? 0))) / 1000
    },
    get playing() {
      return runs.some((run) => run.playState === 'running')
    },
    play: () => {
      direction = 1
      return each_((run) => (run.updatePlaybackRate(rate), run.play()))
    },
    pause: () => each_((run) => run.pause()),
    reverse: () => {
      direction = -1
      return each_((run) => (run.updatePlaybackRate(-rate), run.play()))
    },
    restart: () => {
      seek(0)
      return self.play()
    },
    seek: (time) => {
      seek(time)
      return self
    },
    progress: ((value?: number) => {
      const whole = Number.isFinite(total) ? total : delay + seconds
      return value === undefined ? Math.min(self.time / whole, 1) : self.seek(value * whole)
    }) as Playable['progress'],
    speed: (value) => {
      rate = value
      return each_((run) => run.updatePlaybackRate(value * direction))
    },
    stop: () => {
      for (const run of runs) {
        // Leaves the element as it looks now, then lets the browser forget the animation.
        if (run.effect && (run.effect as KeyframeEffect).target?.isConnected) run.commitStyles()
        run.cancel()
      }
    },
    revert: () => runs.forEach((run) => run.cancel()),
    finished,
  }
  onRevert(self.revert)
  // No scroll timelines in this browser: the same animation, moved by our own trigger.
  if (scroll && !timeline && !still) onScroll({ trigger: scroll, scrub: true, animation: self })
  return self
}
