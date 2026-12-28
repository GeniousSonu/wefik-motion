/**
 * WASP presets: thirty finished effects. Use them from script,
 *
 *     play('.card', 'rise-up', { stagger: 0.08 })
 *
 * or name them in the page and start them all at once:
 *
 *     <h1 data-wasp="rise-up" data-wasp-duration="0.8">Hello</h1>
 *     initWasp()
 */
import { animate, hover, scope, stagger, timeline, toTargets, type Ease, type EaseName, type Playable, type Scope, type Target, type Vars } from '@/lib/wefik/wasp'
import { focusRing, followPointer, magnetic, press, tilt } from '@/lib/wefik/wasp-gesture'
import { motion, type MotionName } from '@/lib/wefik/wasp-motion'
import { inView, onScroll, smoothScroll, type SmoothOptions } from '@/lib/wefik/wasp-scroll'
import { draw, morph, travel } from '@/lib/wefik/wasp-svg'
import { scramble, splitText, typewrite } from '@/lib/wefik/wasp-text'

export interface PresetOptions {
  /** Seconds. */
  duration?: number
  /** Seconds to wait first. */
  delay?: number
  /** How it speeds up and slows down. */
  ease?: Ease
  /** Seconds between children, words or letters. */
  stagger?: number
  /** Where it comes from, or which way it goes. */
  direction?: 'up' | 'down' | 'left' | 'right'
  /** How strong it is. 1 is as designed. */
  intensity?: number
  /** Plays again every time it comes into view. */
  replay?: boolean
}
type Settings = Required<Omit<PresetOptions, 'ease'>> & { ease: Ease }

export type PresetGroup = 'Entrance' | 'Interactive' | 'Text' | 'Scroll' | 'Image' | 'SVG'
export interface Preset {
  /** Its name for people. */
  title: string
  /** The kind of effect it is. */
  group: PresetGroup
  /** What it does, in a sentence. */
  text: string
  /** What sets it off. */
  on: 'view' | 'pointer' | 'press' | 'focus' | 'scroll' | 'state'
  /** What the element has to contain, when that is not obvious. */
  needs?: string
  /** The options it uses when none are given. */
  defaults: PresetOptions
  /** Options that change something here, for tools that show controls. */
  uses: (keyof PresetOptions)[]
  /** Starts it on one element. */
  run: (element: HTMLElement, settings: Settings) => void | (() => void)
}

const away = { up: ['y', 1], down: ['y', -1], left: ['x', 1], right: ['x', -1] } as const
/** Coming up means starting below: the values an element starts from, `distance` pixels off. */
const from = ({ direction, intensity }: Settings, distance: number): Vars => {
  const [axis, sign] = away[direction]
  return { [axis]: [distance * intensity * sign, 0] }
}
/** The clip that hides everything but the edge it opens from. */
const shut = ({ direction }: Settings) => ({ up: 'inset(100% 0% 0% 0%)', down: 'inset(0% 0% 100% 0%)', left: 'inset(0% 0% 0% 100%)', right: 'inset(0% 100% 0% 0%)' })[direction]
const open = 'inset(0% 0% 0% 0%)'
const childrenOf = (element: Element) => [...element.children].filter((child) => !(child instanceof HTMLScriptElement || child instanceof HTMLStyleElement))

/** Where the preset being started puts the animations it makes. */
let making: Playable[] = []

/** Holds an animation at its first frame until the element is seen. */
function whenSeen(element: HTMLElement, { replay }: Settings, motion: Playable) {
  making.push(motion)
  const reset = replay ? () => void motion.pause().seek(0) : undefined
  // A browser does not call something seen while its own clip hides all of it, so those are judged by where they stand.
  if (element.style.clipPath) return void onScroll({ trigger: element, start: 'top 90%', once: !replay, onEnter: () => motion.play(), onEnterBack: () => motion.play(), onLeave: reset, onLeaveBack: reset })
  inView(element, () => (motion.play(), reset), { once: !replay, amount: 0.15 })
}
const entrance =
  (values: (settings: Settings) => Vars) =>
  (element: HTMLElement, settings: Settings): void =>
    whenSeen(element, settings, animate(element, values(settings), { ...settings, stagger: undefined, autoplay: false }))

/** Splits only when it is about to play, so a resize in between cannot leave the wrong lines. */
const textEntrance =
  (part: 'lines' | 'words' | 'chars', values: (settings: Settings) => Vars) =>
  (element: HTMLElement, settings: Settings) => {
    const waiting = animate(element, { opacity: [0, 0] }, { duration: 0, autoplay: false })
    let mine: Scope | null = null
    const made = making
    inView(
      element,
      () => {
        mine = scope(() => {
          const split = splitText(element, { lines: part === 'lines', chars: part === 'chars', mask: part === 'lines' })
          waiting.revert()
          made.push(animate(split[part], values(settings), { ...settings, onComplete: () => !settings.replay && split.revert() }))
        }, element)
        return () => mine?.revert()
      },
      { once: !settings.replay },
    )
    // It starts long after the setup is over, so it has to be stopped by hand.
    return () => mine?.revert()
  }

export const presets = {
  'fade-in': { title: 'Fade In', group: 'Entrance', on: 'view', text: 'Appears where it stands.', defaults: motion.fluid, uses: ['duration', 'delay', 'ease', 'replay'], run: entrance(() => ({ opacity: [0, 1] })) },
  'rise-up': { title: 'Rise Up', group: 'Entrance', on: 'view', text: 'Fades in while moving a short way into place.', defaults: motion.glide, uses: ['duration', 'delay', 'ease', 'direction', 'intensity', 'replay'], run: entrance((s) => ({ opacity: [0, 1], ...from(s, 36) })) },
  'slide-in': { title: 'Slide In', group: 'Entrance', on: 'view', text: 'Travels in from further off, for large things.', defaults: { ...motion.glide, duration: 1.1, direction: 'left' }, uses: ['duration', 'delay', 'ease', 'direction', 'intensity', 'replay'], run: entrance((s) => ({ opacity: [0, 1, 1], ...from(s, 140) })) },
  'scale-reveal': { title: 'Scale Reveal', group: 'Entrance', on: 'view', text: 'Grows the last few percent to its full size.', defaults: motion.glide, uses: ['duration', 'delay', 'ease', 'intensity', 'replay'], run: entrance((s) => ({ opacity: [0, 1], scale: [1 - 0.14 * s.intensity, 1] })) },
  'blur-reveal': { title: 'Blur Reveal', group: 'Entrance', on: 'view', text: 'Comes into focus.', defaults: { ...motion.fluid, duration: 0.8 }, uses: ['duration', 'delay', 'ease', 'intensity', 'replay'], run: entrance((s) => ({ opacity: [0, 1], filter: [`blur(${16 * s.intensity}px)`, 'blur(0px)'] })) },
  'clip-reveal': { title: 'Clip Reveal', group: 'Entrance', on: 'view', text: 'Opens from one edge like a shutter.', defaults: motion.reveal, uses: ['duration', 'delay', 'ease', 'direction', 'replay'], run: entrance((s) => ({ clipPath: [shut(s), open] })) },
  'rotate-reveal': { title: 'Rotate Reveal', group: 'Entrance', on: 'view', text: 'Swings up from its lower edge in 3D.', defaults: motion.glide, uses: ['duration', 'delay', 'ease', 'intensity', 'replay'], run: entrance((s) => ({ opacity: [0, 1], perspective: [900, 900], rotateX: [-55 * s.intensity, 0], y: [30 * s.intensity, 0] })) },
  'stagger-reveal': {
    title: 'Stagger Reveal', group: 'Entrance', on: 'view', text: 'Brings the children in one after another.', needs: 'Two or more children.', defaults: { ...motion.glide, stagger: 0.08 }, uses: ['duration', 'delay', 'ease', 'stagger', 'direction', 'intensity', 'replay'],
    run: (element, s) => whenSeen(element, s, animate(childrenOf(element), { opacity: [0, 1], ...from(s, 32) }, { ...s, autoplay: false })),
  },

  magnetic: { title: 'Magnetic Button', group: 'Interactive', on: 'pointer', text: 'Leans towards the mouse as it comes near.', defaults: {}, uses: ['intensity'], run: (element, s) => magnetic(element, { strength: 0.35 * s.intensity }) },
  'hover-lift': { title: 'Hover Lift', group: 'Interactive', on: 'pointer', text: 'Rises under the mouse or keyboard focus, over a deeper shadow.', defaults: motion.snap, uses: ['duration', 'ease', 'intensity'], run: (element, s) => hover(element, { y: [0, -6 * s.intensity], boxShadow: ['0px 1px 2px 0px rgb(0 0 0 / 0.08)', `0px ${16 * s.intensity}px ${32 * s.intensity}px -8px rgb(0 0 0 / 0.22)`] }, { duration: s.duration, ease: s.ease }) },
  'card-tilt': { title: 'Card Tilt', group: 'Interactive', on: 'pointer', text: 'Turns towards the mouse in 3D.', defaults: {}, uses: ['intensity'], run: (element, s) => tilt(element, { max: 12 * s.intensity }) },
  'press-feedback': { title: 'Press Feedback', group: 'Interactive', on: 'press', text: 'Gives a little when pressed, by hand or by key.', defaults: {}, uses: ['intensity'], run: (element, s) => press(element, { scale: 1 - 0.06 * s.intensity }) },
  'pointer-follow': {
    title: 'Pointer Follow', group: 'Interactive', on: 'pointer', text: 'Trails the mouse while it is inside the parent.', needs: 'An element that is only decoration: it cannot be clicked.', defaults: {}, uses: ['intensity'],
    run: (element, s) => {
      const { position, inset, pointerEvents, margin } = element.style
      Object.assign(element.style, { position: 'fixed', inset: '0 auto auto 0', pointerEvents: 'none', margin: `${-element.offsetHeight / 2}px 0 0 ${-element.offsetWidth / 2}px` })
      const stop = followPointer(element, { within: element.parentElement!, spring: { stiffness: 260 / Math.max(s.intensity, 0.1), damping: 26 } })
      return () => (stop(), void Object.assign(element.style, { position, inset, pointerEvents, margin }))
    },
  },
  'focus-highlight': { title: 'Focus Highlight', group: 'Interactive', on: 'focus', text: 'A ring closes in on whatever has keyboard focus.', defaults: {}, uses: ['intensity'], run: (element, s) => focusRing(element, { gap: 4 * s.intensity }) },

  'line-reveal': { title: 'Line Reveal', group: 'Text', on: 'view', text: 'Lines rise out of nowhere, split where they really wrap.', defaults: { ...motion.reveal, duration: 1, stagger: 0.12 }, uses: ['duration', 'delay', 'ease', 'stagger', 'intensity', 'replay'], run: textEntrance('lines', (s) => ({ y: ['110%', '0%'], rotate: [3 * s.intensity, 0] })) },
  'word-stagger': { title: 'Word Stagger', group: 'Text', on: 'view', text: 'Words arrive one by one.', defaults: { ...motion.glide, stagger: 0.05 }, uses: ['duration', 'delay', 'ease', 'stagger', 'direction', 'intensity', 'replay'], run: textEntrance('words', (s) => ({ opacity: [0, 1], ...from(s, 22) })) },
  'character-stagger': { title: 'Character Stagger', group: 'Text', on: 'view', text: 'Letters arrive one by one.', defaults: { ...motion.spring, stagger: 0.025 }, uses: ['duration', 'delay', 'ease', 'stagger', 'direction', 'intensity', 'replay'], run: textEntrance('chars', (s) => ({ opacity: [0, 1], ...from(s, 26) })) },
  'text-scramble': { title: 'Text Scramble', group: 'Text', on: 'view', text: 'Letters shuffle, then settle from left to right.', defaults: { duration: 1.2 }, uses: ['duration', 'delay'], run: (element, s) => whenSeen(element, { ...s, replay: false }, scramble(element, { duration: s.duration, delay: s.delay, autoplay: false })) },
  typewriter: { title: 'Typewriter', group: 'Text', on: 'view', text: 'Types itself out at a steady pace.', defaults: { intensity: 1 }, uses: ['delay', 'intensity'], run: (element, s) => whenSeen(element, { ...s, replay: false }, typewrite(element, { pace: 24 * s.intensity, delay: s.delay, autoplay: false })) },

  'scroll-reveal': { title: 'Scroll Reveal', group: 'Scroll', on: 'scroll', text: 'Fades and moves in with the scrollbar, and back out with it.', defaults: { ease: 'out' }, uses: ['ease', 'direction', 'intensity'], run: (element, s) => void onScroll({ trigger: element, scrub: 0.2, start: 'top 95%', end: 'top 55%', animation: animate(element, { opacity: [0, 1], ...from(s, 60) }, { ease: s.ease, autoplay: false }) }) },
  'scroll-progress': {
    title: 'Scroll Progress', group: 'Scroll', on: 'scroll', text: 'A bar that fills as the page is read.', needs: 'A thin, full-width element, usually fixed to the top.', defaults: {}, uses: [],
    run: (element) => {
      const { transformOrigin } = element.style
      element.style.transformOrigin = 'left'
      const page = element.closest('[data-wasp-page]') ?? document.body
      onScroll({ trigger: page, scrub: true, start: 'top top', end: 'bottom bottom', animation: animate(element, { scaleX: [0, 1] }, { ease: 'linear', autoplay: false }) })
      return () => void (element.style.transformOrigin = transformOrigin)
    },
  },
  'depth-parallax': { title: 'Depth Parallax', group: 'Scroll', on: 'scroll', text: 'Drifts slower or faster than the page, as if further away.', defaults: {}, uses: ['intensity', 'direction'], run: (element, s) => void onScroll({ trigger: element.parentElement ?? element, scrub: true, animation: animate(element, { [away[s.direction][0]]: [80 * s.intensity * away[s.direction][1], -80 * s.intensity * away[s.direction][1]] }, { ease: 'linear', autoplay: false }) }) },
  'horizontal-story': {
    title: 'Horizontal Story', group: 'Scroll', on: 'scroll', text: 'Holds still while a row travels sideways.', needs: 'One child: a row wider than the view.', defaults: {}, uses: [],
    run: (element) => {
      const row = element.firstElementChild as HTMLElement
      const { overflow } = element.style
      element.style.overflow = 'clip'
      const distance = Math.max(row.scrollWidth - element.clientWidth, 0)
      onScroll({ trigger: element, pin: true, scrub: 0.15, start: 'top top', end: `+=${distance}`, animation: animate(row, { x: [0, -distance] }, { ease: 'linear', autoplay: false }) })
      return () => void (element.style.overflow = overflow)
    },
  },
  'scroll-sequence': {
    title: 'Scroll Sequence', group: 'Scroll', on: 'scroll', text: 'Holds still while its children take the stage in turn.', needs: 'Two or more children, laid over each other.', defaults: { ease: 'inOutSine' }, uses: ['ease', 'direction', 'intensity'],
    run: (element, s) => {
      const parts = childrenOf(element)
      const [axis, sign] = away[s.direction]
      const line = timeline({ autoplay: false, defaults: { duration: 1, ease: s.ease } })
      parts.forEach((part, index) => {
        if (index) line.to(part, { opacity: [0, 1], [axis]: [50 * s.intensity * sign, 0] }, { at: index * 2 - 0.5 })
        if (index < parts.length - 1) line.to(part, { opacity: [1, 0], [axis]: [0, -50 * s.intensity * sign] }, { at: index * 2 + 1 })
      })
      onScroll({ trigger: element, pin: true, scrub: 0.2, start: 'top top', end: `+=${parts.length * 70}%`, animation: line })
    },
  },

  'image-mask': { title: 'Image Mask', group: 'Image', on: 'view', text: 'A circle opens until the whole picture shows.', defaults: { ...motion.reveal, duration: 1.2 }, uses: ['duration', 'delay', 'ease', 'replay'], run: entrance(() => ({ clipPath: ['circle(0% at 50% 50%)', 'circle(75% at 50% 50%)'] })) },
  'image-zoom': {
    title: 'Image Zoom Focus', group: 'Image', on: 'scroll', text: 'Starts close and steps back as it is scrolled into view.', needs: 'A box around one picture.', defaults: {}, uses: ['intensity'],
    run: (element, s) => {
      const picture = element.querySelector('img, video, picture') ?? element.firstElementChild
      const { overflow } = element.style
      element.style.overflow = 'clip'
      onScroll({ trigger: element, scrub: 0.2, start: 'top bottom', end: 'center center', animation: animate(picture, { scale: [1 + 0.35 * s.intensity, 1] }, { ease: 'outSine', autoplay: false }) })
      return () => void (element.style.overflow = overflow)
    },
  },
  'image-clip': {
    title: 'Image Clip Reveal', group: 'Image', on: 'view', text: 'Opens from one edge while the picture inside settles.', needs: 'A box around one picture.', defaults: { ...motion.cinematic, duration: 1.1 }, uses: ['duration', 'delay', 'ease', 'direction', 'intensity', 'replay'],
    run: (element, s) => {
      const picture = element.querySelector('img, video, picture') ?? element.firstElementChild
      const { ease, duration, delay } = s
      whenSeen(element, s, timeline({ autoplay: false, delay, defaults: { ease, duration } }).to(element, { clipPath: [shut(s), open] }).to(picture, { scale: [1 + 0.3 * s.intensity, 1] }, { at: 0, duration: duration * 1.25 }))
    },
  },

  'stroke-draw': { title: 'SVG Stroke Draw', group: 'SVG', on: 'view', text: 'Every line in the drawing draws itself.', needs: 'An SVG with strokes.', defaults: { ...motion.cinematic, duration: 1.6, stagger: 0.1 }, uses: ['duration', 'delay', 'ease', 'stagger', 'replay'], run: (element, s) => whenSeen(element, s, draw(element, { duration: s.duration, delay: s.delay, ease: s.ease, stagger: s.stagger, autoplay: false })) },
  'path-travel': {
    title: 'Path Travel', group: 'SVG', on: 'view', text: 'Something follows a line, turning with it.', needs: 'An SVG with a path, and one element marked data-wasp-traveller.', defaults: { duration: 4, ease: 'inOutSine' }, uses: ['duration', 'delay', 'ease'],
    run: (element, s) => {
      const [path, traveller] = [element.querySelector('path:not([data-wasp-traveller] path)'), element.querySelector('[data-wasp-traveller]')]
      if (path && traveller) whenSeen(element, { ...s, replay: true }, travel(traveller, path, { duration: s.duration, delay: s.delay, ease: s.ease, repeat: Infinity, yoyo: true, autoplay: false }))
    },
  },
  'icon-transition': {
    title: 'Icon Transition', group: 'SVG', on: 'state', text: 'One icon turns into another when its button is pressed or expanded.', needs: 'A path with data-wasp-to holding the second shape, inside a button with aria-pressed or aria-expanded.', defaults: { duration: 0.4, ease: 'inOut' }, uses: ['duration', 'ease'],
    run: (element, s) => {
      const path = (element.matches('path') ? element : element.querySelector('path[data-wasp-to]')) as SVGPathElement | null
      const button = element.closest('[aria-pressed], [aria-expanded]')
      if (!path || !button) return
      const turn = morph(path, path.getAttribute('data-wasp-to')!, { duration: s.duration, ease: s.ease, autoplay: false })
      const isOn = () => button.getAttribute('aria-pressed') === 'true' || button.getAttribute('aria-expanded') === 'true'
      if (isOn()) turn.progress(1)
      const watcher = new MutationObserver(() => (isOn() ? turn.play() : turn.reverse()))
      watcher.observe(button, { attributes: true, attributeFilter: ['aria-pressed', 'aria-expanded'] })
      return () => watcher.disconnect()
    },
  },
} satisfies Record<string, Preset>

export type PresetName = keyof typeof presets
const aliases: Record<string, PresetName> = { 'fade-up': 'rise-up', 'reveal-up': 'rise-up', 'tilt-card': 'card-tilt', 'draw-svg': 'stroke-draw' }

/** Finds a preset by name, or by one of the other names people try first. */
export const presetNamed = (name: string): Preset | undefined => presets[(aliases[name] ?? name) as PresetName]

const base: Settings = { duration: motion.fluid.duration, ease: motion.fluid.ease, delay: 0, stagger: 0.08, direction: 'up', intensity: 1, replay: false }

export interface Played extends Scope {
  /** What it is playing, to pause or hold by the playhead. Text joins in once it has been seen; effects that follow the mouse or the scrollbar have none. */
  readonly motions: Playable[]
}

/** Starts a preset on one or many elements. With several, each waits a little for the one before. */
export function play(target: Target, name: PresetName | (string & {}), options: PresetOptions = {}): Played {
  const preset = presetNamed(name)
  if (!preset) throw new Error(`WASP: there is no preset called "${name}"`)
  const elements = toTargets(target).filter((item): item is HTMLElement => item instanceof Element)
  const own = { ...base, ...preset.defaults, ...Object.fromEntries(Object.entries(options).filter(([, value]) => value !== undefined)) }
  const each = stagger(elements.length > 1 ? own.stagger : 0)
  const motions: Playable[] = []
  const live = scope(() => {
    making = motions
    const stops = elements.map((element, index) => scope(() => preset.run(element, { ...own, delay: own.delay + each(index, elements.length) }), element))
    return () => stops.forEach((stop) => stop.revert())
  })
  return { ...live, motions }
}

/** Reads data-wasp-duration, -delay, -stagger, -intensity, -ease, -direction and -replay. Anything unreadable is left at its default. */
export function readOptions(element: Element): PresetOptions {
  const text = (name: string) => element.getAttribute(`data-wasp-${name}`) ?? undefined
  const number = (name: string) => {
    const value = parseFloat(text(name) ?? '')
    return Number.isFinite(value) ? value : undefined
  }
  const ease = text('ease')
  const direction = text('direction')
  return {
    duration: number('duration'),
    delay: number('delay'),
    stagger: number('stagger'),
    intensity: number('intensity'),
    ease: ease && ease in motion ? motion[ease as MotionName].ease : (ease as EaseName | undefined),
    direction: direction && direction in away ? (direction as PresetOptions['direction']) : undefined,
    replay: element.hasAttribute('data-wasp-replay') || undefined,
  }
}

export interface WaspOptions {
  /** The part of the page to look in. All of it when left out. */
  root?: Element
  /** Looks for data-wasp attributes, now and in anything added later. */
  presets?: boolean
  /** Turns on smooth wheel scrolling. Off unless asked for. */
  smooth?: boolean | SmoothOptions
  /** Called for a name that does not exist. A console warning when left out. */
  onUnknown?: (name: string, element: Element) => void
}

/** Starts every effect named in the page. Call it once; it notices elements that come and go. */
export function initWasp({ root = document.documentElement, presets: find = true, smooth = false, onUnknown = (name) => console.warn(`WASP: there is no preset called "${name}"`) }: WaspOptions = {}): { stop: () => void } {
  const live = new Map<Element, Scope>()
  const start = (element: Element) => {
    if (live.has(element)) return
    const name = element.getAttribute('data-wasp')!
    if (!name) return
    if (!presetNamed(name)) return onUnknown(name, element)
    live.set(element, play(element, name, readOptions(element)))
  }
  const end = (element: Element) => {
    live.get(element)?.revert()
    live.delete(element)
  }
  const within = (node: Node) => (node instanceof Element ? [...(node.matches('[data-wasp]') ? [node] : []), ...node.querySelectorAll('[data-wasp]')] : [])

  let watcher: MutationObserver | null = null
  if (find) {
    within(root).forEach(start)
    // Only what was added or taken away is looked at. The page is never searched again.
    watcher = new MutationObserver((changes) => {
      for (const change of changes) {
        if (change.type === 'attributes') {
          end(change.target as Element)
          if ((change.target as Element).hasAttribute('data-wasp')) start(change.target as Element)
          continue
        }
        // Something moved, as pinning does, is removed and added in one go; it is still in the page, so it is left alone.
        for (const node of change.removedNodes) if (!node.isConnected) within(node).forEach(end)
        for (const node of change.addedNodes) if (node.isConnected) within(node).forEach(start)
      }
    })
    watcher.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-wasp'] })
  }
  const scroller = smooth ? smoothScroll(smooth === true ? {} : smooth) : null
  return {
    stop: () => {
      watcher?.disconnect()
      scroller?.stop()
      ;[...live.keys()].forEach(end)
    },
  }
}
