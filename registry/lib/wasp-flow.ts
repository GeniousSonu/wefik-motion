/**
 * WASP Flow: change the page any way you like, and everything glides from its old place and size to the new one.
 *
 * It measures before and after, then moves each element on its own path. Where a box is stretched, what is inside is
 * stretched back, so pictures, words and corners keep their shape. It writes `translate` and `scale`, never
 * `transform`, so it goes together with animations and styles that use that.
 */
import { animate, entrances, onRevert, prefersReducedMotion, stagger as spread, toEase, toTargets, type EntranceName, type Playable, type TweenOptions, type Value, type Vars } from '@/lib/wefik/wasp'

export interface FlowOptions extends Pick<TweenOptions, 'duration' | 'ease' | 'stagger' | 'essential'> {
  /** The part of the page that may move, as an element or a selector. The whole page when left out. */
  root?: Element | string | null
  /** How added elements come in: a named entrance or your own values. False shows them at once. */
  enter?: EntranceName | Vars | false
  /** How removed elements leave: an entrance played backwards. False takes them away at once. */
  exit?: EntranceName | Vars | false
  /** Runs when everything has arrived. Not when another change takes over first. */
  onComplete?: () => void
}

export interface Flow {
  /** Goes straight to the end. */
  finish: () => void
  /** Settles when everything has arrived, or another change has taken over. */
  readonly finished: Promise<void>
}

interface Box {
  x: number
  y: number
  w: number
  h: number
}

/** An element as it was before the change. */
interface Was {
  box: Box
  /** Its size in the layout, before any scaling. */
  size: [number, number]
  parent: Element | null
  drawn: boolean
  /** Set when it had already been taken away and was still fading. */
  leaving?: Leaving
  opacity?: number
}

interface Item {
  element: HTMLElement
  /** Where the layout puts it now. */
  rest: Box
  from: Box
  to: Box
  /** The nearest element around it that is moved too, and takes it along. */
  carrier?: Item
  /** From the corner of the box to the point it is scaled around. */
  origin: [number, number]
  /** How much smaller this part of the page is shown than it was laid out. */
  shown: [number, number]
  /** What the stylesheet already says. */
  translate: string[]
  scale: number[]
  radius: number[] | null
  /** Its scale changes on the way. */
  resizes: boolean
  /** A cropped picture filling a frame: it covers the frame at every moment and is never squeezed. */
  covers: boolean
  delay: number
  /** Where it is at this moment. */
  now: Box
}

interface Leaving {
  source: Element
  ghost: HTMLElement
  parent: HTMLElement
  size: [number, number]
  motion: Playable
}

interface Run {
  root: Element
  stop: () => void
}

const runs = new Set<Run>()
const leaving = new Set<Leaving>()
const arriving = new Map<Element, Playable>()

const boxOf = (element: Element): Box => {
  const { x, y, width: w, height: h } = element.getBoundingClientRect()
  return { x, y, w, h }
}
const seen = (box?: Box) => Boolean(box && box.w && box.h)
/** On the page and not hidden, though perhaps empty and without any height. */
const drawn = (element: Element, box: Box) => element.isConnected && (seen(box) || element.getClientRects().length > 0)
const near = (a: number, b: number) => Math.abs(a - b) < 0.5
const nameOf = (element: Element) => element.getAttribute('data-flow')

/** Everything in a part of the page that can move by itself, parents first. The inside of a drawing moves as one. */
function elementsIn(root: Element): HTMLElement[] {
  const found = root === document.body ? [] : [root as HTMLElement]
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT, (node) => ((node as SVGElement).ownerSVGElement || (node as Element).hasAttribute('data-flow-ghost') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT))
  while (walker.nextNode()) found.push(walker.currentNode as HTMLElement)
  return found
}

const written = ['translate', 'scale', 'border-radius', 'will-change', 'transition-property'] as const
const colours = 'color, background-color, border-color, fill, stroke, box-shadow'
const held = new Map<HTMLElement, { styles: string[]; users: Set<string> }>()

/** Keeps the element's own CSS transitions off what is animated here, or they would trail behind every frame. Colours still fade. */
function hold(element: HTMLElement, user: string) {
  const known = held.get(element)
  if (known) return known.users.add(user)
  held.set(element, { styles: written.map((name) => element.style.getPropertyValue(name)), users: new Set([user]) })
  const { transitionProperty } = getComputedStyle(element)
  element.style.transitionProperty = transitionProperty === 'all' ? colours : transitionProperty.replace(/\b(all|translate|scale|transform|opacity|border-[\w-]*radius)\b/g, '--none')
}

/** Puts its styles back; with `user`, only once nobody else is using it. */
function release(element: HTMLElement, user?: string) {
  const known = held.get(element)
  if (!known) return
  if (user) known.users.delete(user)
  if (user && known.users.size) return clear(element)
  written.forEach((name, index) => element.style.setProperty(name, known.styles[index]))
  held.delete(element)
}
const clear = (element: HTMLElement) => written.slice(0, 3).forEach((name, index) => element.style.setProperty(name, held.get(element)?.styles[index] ?? ''))

const replaced = /^(img|video|canvas|iframe|svg|picture|object)$/i
const fields = /^(input|textarea|select)$/i
const cells = /^(tr|td|th|thead|tbody|tfoot|option)$/i

/** Stretching this would stretch its letters. */
const holdsText = (element: Element) =>
  fields.test(element.tagName) || [...element.childNodes].some((node) => (node.nodeType === 3 ? node.nodeValue!.trim() : node.nodeType === 1 && !replaced.test((node as Element).tagName) && getComputedStyle(node as Element).display === 'inline' && node.textContent!.trim()))

/** Its edges can be seen, so its size matters. */
const painted = (element: Element, style: CSSStyleDeclaration) =>
  replaced.test(element.tagName) || !/^rgba\(.*, 0\)$|\/ 0\)$/.test(style.backgroundColor) || style.backgroundImage !== 'none' || style.boxShadow !== 'none' || style.overflow !== 'visible' || ['Top', 'Right', 'Bottom', 'Left'].some((side) => parseFloat(style[`border${side}Width` as 'borderTopWidth']))

const corners = ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius'] as const

/** How much a parent is scaled by the page itself, so that a pixel on the screen can be turned into one of its own. */
function shownAs(parent: HTMLElement | null, box?: Box): [number, number] {
  if (!parent?.offsetWidth) return [1, 1]
  const { w, h } = box ?? boxOf(parent)
  const ratio = (on: number, laid: number) => (Math.abs(on - laid) < 1 || !laid ? 1 : on / laid)
  return [ratio(w, parent.offsetWidth), ratio(h, parent.offsetHeight)]
}

function itemFor(element: HTMLElement, style: CSSStyleDeclaration, rest: Box, from: Box, to: Box, carrier: Item | undefined, shown: [number, number]): Item {
  const matrix = new DOMMatrix(style.transform === 'none' ? '' : style.transform)
  const translate = style.translate === 'none' ? [] : style.translate.split(' ')
  const own = style.scale === 'none' ? [1] : style.scale.split(' ').map(Number)
  const scale = [own[0], own[1] ?? own[0]]
  const at = style.transformOrigin.split(' ').map(parseFloat)
  // Turned elements are measured by the box around them, whose middle is the only point that is sure.
  const turned = matrix.b || matrix.c || style.rotate !== 'none'
  const origin: [number, number] = turned ? [rest.w / 2, rest.h / 2] : [scale[0] * (matrix.a * at[0] - matrix.e) * shown[0], scale[1] * (matrix.d * at[1] - matrix.f) * shown[1]]
  const radius = corners.map((corner) => style[corner])
  const plain = radius.every((value) => !value.includes('%')) && radius.some((value) => parseFloat(value))
  return { element, rest, from, to, carrier, origin, shown, translate: [translate[0] ?? '0px', translate[1] ?? '0px'], scale, radius: plain ? radius.map(parseFloat) : null, resizes: Boolean(carrier?.resizes) || !near(from.w, rest.w) || !near(from.h, rest.h), covers: style.objectFit === 'cover' && carrier?.element === element.parentElement && near(carrier.rest.w, rest.w) && near(carrier.rest.h, rest.h), delay: 0, now: from }
}

const axes = ['x', 'y'] as const
const round = (value: number) => Math.round(value * 1e4) / 1e4

/** Works out where an element should be on the screen, and what to write so that it is, whatever its carrier is doing. */
function draw(item: Item, progress: number) {
  const { element, rest, from, to, carrier, origin, shown, translate, scale, radius } = item
  const between = (key: keyof Box) => from[key] + (to[key] - from[key]) * progress
  const now = (item.now = { x: between('x'), y: between('y'), w: Math.max(between('w'), 0.01), h: Math.max(between('h'), 0.01) })
  if (item.covers) {
    const by = Math.max(now.w / rest.w, now.h / rest.h)
    Object.assign(now, { x: now.x + (now.w - rest.w * by) / 2, y: now.y + (now.h - rest.h * by) / 2, w: rest.w * by, h: rest.h * by })
  }
  const around = carrier ? [carrier.now.w / carrier.rest.w, carrier.now.h / carrier.rest.h] : [1, 1]
  const own = [now.w / rest.w / around[0], now.h / rest.h / around[1]]
  const move = axes.map((axis, index) => {
    const place = carrier ? carrier.rest[axis] + (now[axis] - carrier.now[axis]) / around[index] : now[axis]
    return round((place - rest[axis] - origin[index] * (1 - own[index])) / shown[index])
  })
  element.style.translate = translate.map((base, index) => (parseFloat(base) ? `calc(${base} + ${move[index]}px)` : `${move[index]}px`)).join(' ')
  // One that keeps its size, in a carrier that does too, only has to be moved.
  if (!item.resizes) return
  element.style.scale = own.map((value, index) => round(value * scale[index])).join(' ')
  // Corners are drawn before the box is scaled, so they are given what is left of them afterwards.
  if (radius) element.style.borderRadius = [now.w / rest.w, now.h / rest.h].map((by) => radius.map((value) => `${round(value / by)}px`).join(' ')).join(' / ')
}

/** The opening value of an entrance, which is where the way out ends. */
const away = (vars: Vars): Vars => {
  const first = (value: Value | readonly (Value | null)[]) => (Array.isArray(value) ? value.find((stop) => stop !== null) : value) as Value
  return Object.fromEntries(Object.entries(vars).map(([key, value]) => [key, typeof value === 'function' ? (index: number, target: object) => first(value(index, target)) : first(value)]))
}
const usual: Vars = { opacity: [0, null], scale: [0.9, null] }

/** Puts a copy of a removed element where it was. A copy, because a framework may still want the element itself. */
function ghostOf(source: Element): HTMLElement {
  const ghost = source.cloneNode(true) as HTMLElement
  const pictures = ghost.querySelectorAll('canvas')
  source.querySelectorAll('canvas').forEach((canvas, index) => canvas.width && canvas.height && pictures[index].getContext('2d')?.drawImage(canvas, 0, 0))
  // A second element with the same id or radio button name would take over from the first.
  for (const each of [ghost, ...ghost.querySelectorAll('[id], [name]')]) {
    if ((each as SVGElement).ownerSVGElement) continue
    each.removeAttribute('id')
    each.removeAttribute('name')
  }
  ghost.hidden = false
  if (ghost.style.display === 'none') ghost.style.display = ''
  ghost.setAttribute('data-flow-ghost', '')
  ghost.setAttribute('aria-hidden', 'true')
  ghost.inert = true
  return ghost
}

/** Everything the stylesheet makes of an element, to see whether something changed it. */
const looksOf = (element: Element) => {
  const style = getComputedStyle(element)
  return Array.from(style, (name) => style.getPropertyValue(name)).join()
}

/**
 * Copies count as children, so rules such as :last-child or stripes could let go of the real ones. Only the last child
 * can notice copies that stand before it. If it does they go to the end, and if that shows too, the page goes first
 * and they are left out.
 */
function putIn(parent: HTMLElement, ghosts: HTMLElement[]): boolean {
  const last = parent.lastElementChild as HTMLElement | null
  const witness = last ?? parent
  const { transition } = witness.style
  // A style on its way to another value would look unchanged.
  witness.style.transition = 'none'
  const before = looksOf(witness)
  if (last) last.before(...ghosts)
  else parent.append(...ghosts)
  let fine = looksOf(witness) === before
  if (!fine && last) {
    parent.append(...ghosts)
    fine = looksOf(witness) === before
  }
  if (!fine) ghosts.forEach((ghost) => ghost.remove())
  witness.style.transition = transition
  return fine
}

const lent = new Map<HTMLElement, string>()

/** Lets a box that cuts off what is in it do the same to a copy, which is placed absolutely and would escape it. */
function lendPlace(parent: HTMLElement) {
  if (lent.has(parent)) return
  const { overflow, position } = getComputedStyle(parent)
  if (overflow === 'visible' || position !== 'static' || !seen(boxOf(parent))) return
  // Something in it may be placed by a box further out, and has to stay there.
  if ([...parent.querySelectorAll<HTMLElement>('*')].some((element) => !element.closest('[data-flow-ghost]') && getComputedStyle(element).position === 'absolute' && !parent.contains(element.offsetParent))) return
  lent.set(parent, parent.style.position)
  parent.style.position = 'relative'
}

function takeAway({ ghost, parent }: Leaving) {
  ghost.remove()
  for (const other of leaving) if (other.ghost === ghost) leaving.delete(other)
  if (!lent.has(parent) || [...leaving].some((other) => other.parent === parent)) return
  parent.style.position = lent.get(parent)!
  lent.delete(parent)
}

/** Measures now, and returns the function that starts the movement once the page has changed. */
function look({ root: within, duration, ease = 'sting', stagger, essential, enter = usual, exit = usual, onComplete }: FlowOptions): { start: () => Flow; undo: () => void } {
  let root: Element = (within ? (toTargets(within)[0] as Element) : null) ?? document.body
  // A part of something that is already moving is measured together with the whole of it.
  for (const run of runs) if (run.root.contains(root)) root = run.root

  const before = new Map<Element, Was>()
  for (const element of elementsIn(root)) {
    const box = boxOf(element)
    const [width, height] = [element.offsetWidth ?? box.w, element.offsetHeight ?? box.h]
    before.set(element, { box, size: [Math.abs(width - box.w) < 1 ? box.w : width, Math.abs(height - box.h) < 1 ? box.h : height], parent: element.parentElement, drawn: drawn(element, box) })
  }
  for (const each of leaving) {
    if (!root.contains(each.ghost)) continue
    before.set(each.source, { box: boxOf(each.ghost), size: each.size, parent: each.parent, drawn: false, leaving: each, opacity: Number(getComputedStyle(each.ghost).opacity) })
  }
  // Out of the page while it is changed, so nobody counts or moves a copy by mistake.
  const fading = [...before.values()].flatMap(({ leaving: each }) => each ?? [])
  for (const { ghost } of fading) ghost.remove()
  const undo = () => {
    for (const each of fading) if (leaving.has(each) && each.parent.isConnected) putIn(each.parent, [each.ghost])
  }

  const start = () => {
    const loose = new Set<HTMLElement>()
    for (const run of [...runs]) if (root.contains(run.root)) run.stop()
    for (const [element, { users }] of held) if (!users.size) loose.add(element)

    const list = elementsIn(root)
    const after = new Map<Element, Box>(list.map((element) => [element, boxOf(element)]))
    const here = (element: Element) => drawn(element, after.get(element) ?? boxOf(element))

    const named = new Map<string, [Element, Was][]>()
    const gone: [Element, Was][] = []
    for (const entry of before) {
      if (!seen(entry[1].box)) continue
      const name = nameOf(entry[0])
      if (name) named.set(name, [...(named.get(name) ?? []), entry])
      if (!here(entry[0])) gone.push(entry)
    }
    const lost = new Set(gone.map(([element]) => element))
    const followed = new Set<Element>()

    /** Where an element comes from: the one that gave way to it by name, itself, or one that shares its name. */
    const pastOf = (element: Element): Was | undefined => {
      const others = named.get(nameOf(element) ?? '') ?? []
      const passed = others.find(([other]) => other !== element && lost.has(other))
      if (passed) followed.add(passed[0])
      const own = before.get(element)
      return passed?.[1] ?? (seen(own?.box) ? own : others.at(-1)?.[1])
    }

    const holdsOld = new Set<Element>()
    const holdsFixed = new Set<Element>()
    const mark = (set: Set<Element>, element: Element) => {
      for (let up = element.parentElement; up && !set.has(up); up = up.parentElement) set.add(up)
    }
    const pasts = new Map<Element, Was | undefined>()
    for (const element of list) {
      if (!seen(after.get(element))) continue
      const past = pastOf(element)
      pasts.set(element, past)
      if (past) mark(holdsOld, element)
      // Moving an element would tie anything fixed inside it to that element instead of to the window.
      if (element.offsetParent === null) mark(holdsFixed, element)
    }

    const items: Item[] = []
    const carriers = new Map<Element, Item | undefined>()
    const added = new Set<Element>()
    const newcomers: { element: HTMLElement; opacity?: number }[] = []
    const inView = (a: Box, b: Box) => Math.min(a.x, b.x) < innerWidth && Math.max(a.x + a.w, b.x + b.w) > 0 && Math.min(a.y, b.y) < innerHeight && Math.max(a.y + a.h, b.y + b.h) > 0

    for (const element of list) {
      const carrier = carriers.get(element.parentElement!)
      carriers.set(element, carrier)
      const rest = after.get(element)!
      if (!seen(rest)) continue
      const past = pasts.get(element)
      if (!past) {
        if (added.has(element.parentElement!)) added.add(element)
        else if (!holdsOld.has(element) && !before.get(element)?.drawn) {
          added.add(element)
          newcomers.push({ element })
        }
      } else if (past.leaving) newcomers.push({ element, opacity: past.opacity })

      const drift = carrier ? [carrier.from.x - carrier.to.x, carrier.from.y - carrier.to.y] : [0, 0]
      // Something new belongs to its parent from the start.
      let from: Box = past?.box ?? { ...rest, x: rest.x + drift[0], y: rest.y + drift[1] }
      const resized = !near(from.w, rest.w) || !near(from.h, rest.h)
      if (!carrier?.resizes && !resized && near(from.x - rest.x, drift[0]) && near(from.y - rest.y, drift[1])) continue
      if (holdsFixed.has(element) || (!carrier && !inView(from, rest))) continue
      const style = getComputedStyle(element)
      if (style.display === 'inline' && !replaced.test(element.tagName)) continue
      if (resized) {
        const text = holdsText(element)
        // Nobody sees the size of a box without edges, so only what is in it moves.
        if (!text && (!painted(element, style) || rest.h > innerHeight * 1.5 || from.h > innerHeight * 1.5)) continue
        const turned = style.rotate !== 'none' || (style.transform !== 'none' && !/^matrix\([^,]+, 0, 0,/.test(style.transform))
        if (text || turned) from = { x: from.x + (turned || style.textAlign === 'center' ? (from.w - rest.w) / 2 : 0), y: from.y + (turned ? (from.h - rest.h) / 2 : 0), w: rest.w, h: rest.h }
      }
      const item = itemFor(element, style, rest, from, rest, carrier, shownAs(element.parentElement, after.get(element.parentElement!)))
      carriers.set(element, item)
      items.push(item)
    }

    const goodbyes: Leaving[] = []
    const copies = new Map<HTMLElement, { source: Element; ghost: HTMLElement; was: Was }[]>()
    for (const [source, was] of gone) {
      const { parent, box, size } = was
      if (was.leaving && (followed.has(source) || !parent?.isConnected)) {
        was.leaving.motion.stop()
        leaving.delete(was.leaving)
      }
      const unwanted = exit === false || followed.has(source) || !parent?.isConnected || lost.has(parent) || !here(parent) || cells.test(source.tagName) || !inView(box, box)
      release(source as HTMLElement)
      // The copy goes on from how it looks now; the element itself must be whole if it is ever put back.
      const ghost = unwanted ? null : (was.leaving?.ghost ?? ghostOf(source))
      arriving.get(source)?.revert()
      if (!ghost || !parent) continue
      const home = parent as HTMLElement
      ghost.style.cssText += `;position:absolute;inset:0 auto auto 0;margin:0;box-sizing:border-box;width:${size[0]}px;height:${size[1]}px;min-width:0;min-height:0;max-width:none;max-height:none;pointer-events:none;transition:none;translate:none;scale:none`
      copies.set(home, [...(copies.get(home) ?? []), { source, ghost, was }])
    }
    for (const [parent, all] of copies) {
      const fine = putIn(parent, all.map(({ ghost }) => ghost))
      if (fine) lendPlace(parent)
      for (const { source, ghost, was } of all) {
        if (!fine) {
          was.leaving?.motion.stop()
          continue
        }
        const { box, size } = was
        const carrier = carriers.get(parent)
        const to = carrier ? { ...box, x: box.x + carrier.to.x - carrier.from.x, y: box.y + carrier.to.y - carrier.from.y } : box
        goodbyes.push({ source, ghost, parent, size, motion: was.leaving?.motion as Playable })
        items.push(itemFor(ghost, getComputedStyle(ghost), boxOf(ghost), box, to, carrier, shownAs(parent, after.get(parent))))
      }
    }

    // Everything has been measured; from here on it is only written.
    const curve = toEase(ease)
    const each = duration ?? curve.duration ?? 0.6
    const delays = typeof stagger === 'number' ? spread(stagger) : stagger
    const timing = { duration: each, ease, essential }
    const motions: Playable[] = []
    let total = each
    items.forEach((item, index) => {
      if (!item.element.hasAttribute('data-flow-ghost')) {
        item.delay = delays?.(index, items.length) ?? 0
        hold(item.element, 'glide')
        // A layer each saves drawing them again, until there are so many that the layers cost more.
        if (items.length <= 60) item.element.style.willChange = 'translate, scale'
        loose.delete(item.element)
      }
      total = Math.max(total, item.delay + each)
    })
    // Those that were moving and now are not.
    loose.forEach((element) => release(element))

    newcomers.forEach(({ element, opacity }, index) => {
      const back = before.get(element)?.leaving
      if (back) {
        back.motion.stop()
        leaving.delete(back)
      }
      if (enter === false && opacity === undefined) return
      arriving.get(element)?.revert()
      hold(element, 'enter')
      const vars = opacity !== undefined ? { opacity: [opacity, null] } : typeof enter === 'string' ? entrances[enter] : (enter as Vars)
      const motion = animate(element, vars, { ...timing, delay: delays?.(index, newcomers.length) })
      arriving.set(element, motion)
      motions.push(motion)
      void motion.finished.then(() => {
        if (arriving.get(element) !== motion) return
        arriving.delete(element)
        motion.revert()
        release(element, 'enter')
      })
    })
    for (const bye of goodbyes) {
      if (!bye.motion) {
        bye.motion = animate(bye.ghost, away(typeof exit === 'string' ? entrances[exit] : (exit as Vars)), { ...timing, duration: each / 2 })
        leaving.add(bye)
        void bye.motion.finished.then(() => takeAway(bye))
      }
      motions.push(bye.motion)
    }

    const place = (time: number) => {
      for (const item of items) {
        const local = Math.min(Math.max((time - item.delay) / each, 0), 1)
        draw(item, local === 0 || local === 1 ? local : curve(local))
      }
    }
    place(0)
    let over = false
    const end = () => {
      runs.delete(run)
      for (const { element } of items) if (!element.hasAttribute('data-flow-ghost')) release(element, 'glide')
    }
    const clock = animate({ at: 0 }, { at: 1 }, { duration: items.length ? total : 0, ease: 'linear', essential, onUpdate: (progress) => runs.has(run) && place(progress * total) })
    const run: Run = {
      root,
      stop: () => {
        over = true
        runs.delete(run)
        clock.stop()
        for (const { element } of items) {
          clear(element)
          held.get(element)?.users.delete('glide')
        }
      },
    }
    runs.add(run)
    const finished = Promise.all([clock.finished.then(() => over || end()), ...motions.map((motion) => motion.finished)]).then(() => {
      if (!over) onComplete?.()
    })
    const finish = () => {
      if (!over && runs.has(run)) {
        clock.stop()
        end()
      }
      for (const { element } of newcomers) {
        const motion = arriving.get(element)
        if (!motion || !motions.includes(motion)) continue
        arriving.delete(element)
        motion.revert()
        release(element, 'enter')
      }
      for (const bye of goodbyes) {
        bye.motion.stop()
        takeAway(bye)
      }
    }
    return { finish, finished }
  }
  return { start, undo }
}

/**
 * Makes a change to the page and lets everything glide to its new place: moved, resized, added, removed or put in
 * another parent. Call it again at any moment; things go on from where they are.
 *
 *     flow(() => list.prepend(list.lastElementChild))
 *
 * When the change is only drawn a moment later, return a promise for it: `flow(() => { items.value.reverse(); return nextTick() })`
 * in Vue. In React, use the hook from use-flow, which has the new state drawn at once.
 */
export function flow(change: (() => void) | (() => Promise<void>), options: FlowOptions = {}): Flow {
  if (!options.essential && prefersReducedMotion()) {
    const finished = Promise.resolve(change()).then(() => options.onComplete?.())
    return { finish: () => {}, finished }
  }
  const { start, undo } = look(options)
  let waiting: void | Promise<void>
  try {
    waiting = change()
  } catch (error) {
    undo()
    throw error
  }
  let made: Flow | undefined
  let skipped = false
  const go = () => {
    made = start()
    if (skipped) made.finish()
    return made.finished
  }
  const later = waiting as Promise<void> | undefined
  const finished = typeof later?.then === 'function'
      ? later.then(go, (error) => {
          undo()
          throw error
        })
      : go()
  const finish = () => {
    skipped = true
    made?.finish()
  }
  onRevert(finish)
  return { finish, finished }
}
