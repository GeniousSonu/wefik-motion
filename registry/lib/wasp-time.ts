/**
 * WASP Time Machine: a small bar for development. Hold the page, drag back through its last seconds of movement, look
 * at it slowly, see what is moving, and click an element to read which animation moves it and copy its code.
 *
 *     if (process.env.NODE_ENV !== 'production') (await import('@/lib/wefik/wasp-time')).timeMachine()
 *
 * Nothing else imports this file, so it only reaches your visitors if you import it without that check. It holds back
 * the page's animation frames, and puts back earlier `style` attributes and earlier moments of CSS and browser
 * animations. What is drawn on a canvas, timers, state and the scroll position are not turned back.
 */
import { configure, eases, hooks, type TweenOptions, type Vars } from '@/lib/wefik/wasp'

/** Seconds of movement that can be turned back. Time in which nothing moves is not counted. */
const KEEP = 6
const BOXES = 24

type Tween = Parameters<NonNullable<typeof hooks.tween>>[0]

interface Note {
  tween: Tween
  vars: Vars
  options: TweenOptions
  /** Where it was when it was last drawn, in seconds. */
  time: number
}

const css = `
:host{all:initial;position:fixed;inset:auto 12px 12px;z-index:2147483647;display:flex;justify-content:center;pointer-events:none;font:13px/1.4 ui-sans-serif,system-ui,sans-serif;color:#fafafa}
section{position:relative;z-index:1;pointer-events:auto;width:min(44rem,100%);max-height:60vh;overflow:auto;background:#111113;border:1px solid #52525b;border-radius:14px;box-shadow:0 12px 40px #0008}
.bar{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:8px}button,select{font:inherit;color:inherit;min-height:32px;background:#27272a;border:0;border-radius:8px;padding:0 10px;cursor:pointer}
button[aria-pressed=true]{background:#facc15;color:#0a0a0a}:focus-visible{outline:2px solid #facc15;outline-offset:2px}select{max-width:11rem}input{flex:1 1 8rem;min-width:6rem;height:32px;margin:0;accent-color:#facc15}
output{min-width:5.2rem;text-align:right;font-variant-numeric:tabular-nums}.about{border-top:1px solid #3f3f46;padding:10px 12px}p,h2,pre{margin:0;font-size:inherit}h2{font-weight:600}.about>*+*{margin-top:8px}
.one{display:flex;align-items:center;justify-content:space-between;gap:8px}pre{overflow:auto;padding:10px;background:#09090b;border-radius:8px;font:12px/1.5 ui-monospace,monospace;user-select:text}[hidden]{display:none!important}
.ray{position:fixed;left:0;top:0;pointer-events:none;outline:2px solid #facc15}.ray span{position:absolute;left:0;bottom:100%;padding:1px 5px;background:#facc15;color:#0a0a0a;font-size:11px;white-space:nowrap;max-width:15rem;overflow:hidden;text-overflow:ellipsis}
@media(pointer:coarse){button,select,input{min-height:44px}}`

const identifier = /^[a-z_$][\w$]*$/i
const plainClass = /^[a-z][\w-]*$/i
const nameOf = (element: Element) => {
  const known = [...element.classList].find((each) => plainClass.test(each))
  return element.id && plainClass.test(element.id) ? `#${element.id}` : known ? `.${known}` : element.tagName.toLowerCase()
}
/** A selector for exactly these targets where there is one, and otherwise the closest thing to it. */
function selectorOf(targets: readonly object[]): string {
  const elements = targets.filter((each): each is Element => each instanceof Element)
  if (!elements.length) return 'thing'
  if (elements.length === 1) return nameOf(elements[0])
  const shared = [...elements[0].classList].filter((name) => plainClass.test(name) && elements.every((each) => each.classList.contains(name)))
  const exact = shared.find((name) => document.getElementsByClassName(name).length === elements.length)
  return exact || shared[0] ? `.${exact ?? shared[0]}` : elements[0].tagName.toLowerCase()
}

const quote = (text: string) => `'${text.replace(/[\\']/g, '\\$&').replace(/\n/g, '\\n')}'`
const written = (value: unknown): string => (typeof value === 'string' ? quote(value) : Array.isArray(value) ? `[${value.map(written).join(', ')}]` : String(value))
const object = (entries: [string, string][]) => `{ ${entries.map(([key, value]) => `${identifier.test(key) ? key : quote(key)}: ${value}`).join(', ')} }`

/** The call that makes this animation. Functions with a memory of their own cannot be written out, and are named instead. */
export function codeOf(targets: readonly object[], vars: Vars, options: TweenOptions): string {
  const chosen: [string, string][] = []
  const left: string[] = []
  for (const key of ['duration', 'ease', 'delay', 'stagger', 'repeat', 'yoyo', 'essential', 'decorative'] as const) {
    const value = options[key]
    // No duration is a choice. The other zeros are what you get without them.
    if (!value && !(value === 0 && key === 'duration')) continue
    if (typeof value !== 'function') chosen.push([key, written(value)])
    else {
      const name = Object.entries(eases).find(([, ease]) => ease === value)?.[0]
      if (name) chosen.push([key, quote(name)])
      else left.push(key)
    }
  }
  for (const key of ['onStart', 'onUpdate', 'onComplete'] as const) if (options[key]) left.push(key)
  const selector = selectorOf(targets)
  const call = `animate(${selector === 'thing' ? selector : quote(selector)}, ${object(Object.entries(vars).map(([key, value]) => [key, written(value)]))}${chosen.length ? `, ${object(chosen)}` : ''})`
  return left.length ? `// Take ${left.join(' and ')} from your own code: ${left.length > 1 ? 'they are functions' : 'it is a function'}.\n${call}` : call
}

let open: (() => void) | null = null

/** Opens the bar. Call it before your animations are made, so that it knows them. Returns a function that closes it. */
export function timeMachine(): () => void {
  open?.()
  const host = document.createElement('div')
  host.setAttribute('data-wasp-time', '')
  const root = host.attachShadow({ mode: 'open' })
  root.innerHTML = `<style>${css}</style><div data-rays aria-hidden="true"></div><section role="region" aria-label="WASP Time Machine"><div class="bar"><button data-hold aria-pressed="false">Hold</button><input type="range" min="0" max="0" step="0.01" value="0" aria-label="Moment"><output>Now</output><button data-speed="1" aria-pressed="true" aria-label="Full speed">1×</button><button data-speed="0.25" aria-pressed="false" aria-label="Quarter speed">¼×</button><button data-speed="0.1" aria-pressed="false" aria-label="Tenth speed">⅒×</button><button data-ray aria-pressed="false">X-ray</button><button data-pick aria-pressed="false">Pick</button><select aria-label="Elements that moved"><option value="">Moved…</option></select><button data-close aria-label="Close">✕</button></div><div class="about" hidden></div></section>`
  const $ = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector)!
  const [hold, slider, says, list, about, rays] = [$('[data-hold]'), $<HTMLInputElement>('input'), $('output'), $<HTMLSelectElement>('select'), $('.about'), $('[data-rays]')]

  /** Counts only while something moves, so a pause before you press Hold loses nothing. */
  let clock = 0
  let moved = false
  /** What the page had chosen before one of the speeds here was pressed. */
  let speed: number | null = null
  let ray = false
  let picking = false
  let chosen: Element | null = null
  /** Every style an element had, and since when. */
  const styles = new Map<Element, { at: number; css: string | null }[]>()
  /** CSS and browser animations: when each was last seen running, and where it was then. */
  const browser = new Map<Animation, { at: number; time: number }>()
  const notes = new WeakMap<object, Note[]>()

  const others = hooks.tween
  const listen: typeof hooks.tween = (tween, vars, options) => {
    others?.(tween, vars, options)
    // Copied now: the engine fills in what null stands for.
    const note: Note = { tween, vars: { ...vars }, options, time: -1 }
    const draw = tween.draw
    tween.draw = (time, forward) => {
      note.time = time
      draw(time, forward)
    }
    for (const target of tween.targets) notes.set(target, [note, ...(notes.get(target) ?? [])].slice(0, 8))
  }
  hooks.tween = listen

  // Every frame the page asks for goes through here, so all of them can be held back at once.
  const { requestAnimationFrame: ask, cancelAnimationFrame: cancel } = window
  const waiting = new Map<number, FrameRequestCallback>()
  let held = false
  let next = -1
  const askHere = (work: FrameRequestCallback) => {
    if (held) {
      waiting.set(next, work)
      return next--
    }
    const id = ask((now) => (held ? void waiting.set(id, work) : work(now)))
    return id
  }
  const cancelHere = (id: number) => {
    waiting.delete(id)
    cancel(id)
  }
  window.requestAnimationFrame = askHere
  window.cancelAnimationFrame = cancelHere
  const letGo = () =>
    ask((now) => {
      if (held) return
      // The engine sees one long frame here. It must not count, or everything would skip ahead.
      const chosen = hooks.speed
      configure({ speed: 0 })
      const due = [...waiting.values()]
      waiting.clear()
      for (const work of due) {
        try {
          work(now)
        } catch (error) {
          reportError(error)
        }
      }
      // Unless one of them has just chosen another.
      if (!hooks.speed) configure({ speed: chosen })
    })

  const note = (changes: MutationRecord[]) => {
    for (const { target, oldValue } of changes) {
      const element = target as Element
      const past = styles.get(element) ?? [{ at: -Infinity, css: oldValue }]
      styles.set(element, past)
      const now = element.getAttribute('style')
      if (past.at(-1)!.at === clock) past.at(-1)!.css = now
      else past.push({ at: clock, css: now })
      moved = true
    }
  }
  const watcher = new MutationObserver(note)
  watcher.observe(document.documentElement, { attributes: true, attributeFilter: ['style'], attributeOldValue: true, subtree: true })

  /** Browser animations paused here, and those of them that were running. */
  const paused = new Set<Animation>()
  const resume = new Set<Animation>()

  /** Draws the page as it was at `at`. */
  const show = (at: number) => {
    note(watcher.takeRecords())
    const before = new Set(document.getAnimations())
    let wrote = false
    for (const [element, past] of styles) {
      const css = (past.filter((each) => each.at <= at).at(-1) ?? past[0]).css
      if (css === element.getAttribute('style')) continue
      wrote = true
      if (css === null) element.removeAttribute('style')
      else element.setAttribute('style', css)
    }
    watcher.takeRecords()
    // Where the page's own CSS has transitions, the way back would be a slide and not a jump.
    if (wrote) for (const animation of document.getAnimations()) if (animation instanceof CSSTransition && !before.has(animation)) animation.cancel()
    for (const [animation, seen] of browser) {
      const state = animation.playState
      // What the page has paused itself is its own affair, and what is over only matters for an earlier moment.
      if (state === 'idle' || (state === 'paused' && !paused.has(animation)) || (state === 'finished' && at >= seen.at)) continue
      if (state === 'running') resume.add(animation)
      paused.add(animation)
      animation.pause()
      animation.currentTime = Math.max(seen.time - Math.max(seen.at - at, 0) * 1000 * animation.playbackRate, 0)
    }
  }
  const moment = () => (held ? clock + Number(slider.value) : clock)
  const setHeld = (to: boolean) => {
    if (to === held) return
    held = to
    hold.textContent = held ? 'Play' : 'Hold'
    hold.setAttribute('aria-pressed', String(held))
    if (held) {
      stretch()
      return show(clock)
    }
    show(Infinity)
    slider.value = '0'
    // One that had already ended stays at its end: to finish it again would tell the page so twice.
    for (const animation of resume) if (animation.playState === 'paused') animation.play()
    resume.clear()
    paused.clear()
    says.textContent = 'Now'
    letGo()
  }
  const stretch = () => {
    const first = Math.min(clock, ...[...styles.values()].map((past) => past[1]?.at ?? clock), ...[...browser.values()].map(({ at, time }) => at - time / 1000))
    slider.min = String(-Math.min(clock - first, KEEP, clock).toFixed(2))
  }

  /** What moves an element, in words and code. */
  const explain = () => {
    if (!chosen) return
    const element = chosen
    about.hidden = false
    const title = document.createElement('h2')
    title.textContent = nameOf(element)
    const known = [...(notes.get(element) ?? [])].sort((a, b) => Number(running(b)) - Number(running(a))).slice(0, 3)
    const native = element.getAnimations()
    const parts: Element[] = [title]
    const say = (text: string) => {
      const line = document.createElement('p')
      line.textContent = text
      parts.push(line)
      return line
    }
    for (const each of known) {
      const row = document.createElement('div')
      row.className = 'one'
      const state = document.createElement('p')
      state.textContent = each.time < 0 ? 'Not started' : running(each) ? `Running, ${Math.round((each.time / each.tween.length) * 100)}%` : 'Finished'
      const copy = document.createElement('button')
      copy.textContent = 'Copy code'
      const code = document.createElement('pre')
      code.tabIndex = 0
      code.textContent = codeOf(each.tween.targets, each.vars, each.options)
      copy.onclick = () =>
        void Promise.resolve(navigator.clipboard?.writeText(code.textContent!) ?? Promise.reject()).then(
          () => (copy.textContent = 'Copied'),
          () => {
            root.ownerDocument.getSelection()?.selectAllChildren(code)
            copy.textContent = 'Select and copy'
          },
        )
      row.append(state, copy)
      parts.push(row, code)
    }
    for (const animation of native.slice(0, 3)) say(`${animation instanceof CSSTransition ? `CSS transition of ${animation.transitionProperty}` : animation instanceof CSSAnimation ? `CSS animation ${animation.animationName}` : 'An animation run by the browser'}, ${animation.playState}.`)
    if (!known.length && !native.length) say(styles.has(element) ? 'Something changed its style, but no WASP animation made since this was opened. Open the Time Machine before your animations are made, and reload.' : 'Nothing has moved it lately.')
    about.replaceChildren(...parts)
  }
  const running = ({ time, tween }: Note) => time >= 0 && time < tween.length

  const setPicking = (to: boolean) => {
    picking = to
    $('[data-pick]').setAttribute('aria-pressed', String(to))
    document.documentElement.style.cursor = to ? 'crosshair' : ''
    note(watcher.takeRecords().filter(({ target }) => target !== document.documentElement))
  }
  const choose = (element: Element | null) => {
    chosen = element
    if (element) explain()
    else about.hidden = true
  }
  const mine = (event: Event) => event.composedPath().includes(host)
  const press = (event: Event) => {
    if (!picking || mine(event)) return
    event.preventDefault()
    event.stopImmediatePropagation()
    if (event.type !== 'click') return
    setPicking(false)
    const path = event.composedPath().filter((each): each is Element => each instanceof Element)
    // What WASP moves comes first: a part inside it may only be changing its colour.
    choose(path.find((each) => notes.has(each)) ?? path.find((each) => styles.has(each) || each.getAnimations().length) ?? path[0] ?? null)
  }
  const presses = ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click'] as const
  for (const type of presses) window.addEventListener(type, press, true)
  const escape = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !picking) return
    event.stopImmediatePropagation()
    setPicking(false)
  }
  window.addEventListener('keydown', escape, true)
  // Keys pressed here are for the bar and not for the page's own shortcuts.
  host.addEventListener('keydown', (event) => event.stopPropagation())

  slider.addEventListener('input', () => {
    const back = Number(slider.value)
    setHeld(true)
    show(clock + back)
    says.textContent = back > -0.005 ? 'Now' : `${(-back).toFixed(2)} s ago`
    slider.setAttribute('aria-valuetext', says.textContent)
  })
  let offered: Element[] = []
  const offer = () => {
    offered = [...styles.keys()].filter((each) => each.isConnected && each !== document.documentElement).slice(-40)
    list.replaceChildren(list.options[0], ...offered.map((each, index) => new Option(nameOf(each), String(index))))
    list.value = ''
  }
  list.addEventListener('pointerdown', offer)
  list.addEventListener('focus', offer)
  list.addEventListener('change', () => choose(offered[Number(list.value)] ?? null))
  root.addEventListener('click', (event) => {
    const button = (event.target as Element).closest('button')
    if (!button) return
    if (button === hold) setHeld(!held)
    else if (button.dataset.speed) {
      speed ??= hooks.speed
      configure({ speed: Number(button.dataset.speed) })
      root.querySelectorAll('[data-speed]').forEach((each) => each.setAttribute('aria-pressed', String(each === button)))
    } else if ('ray' in button.dataset) button.setAttribute('aria-pressed', String((ray = !ray)))
    else if ('pick' in button.dataset) setPicking(!picking)
    else if ('close' in button.dataset) close()
  })

  const boxes = Array.from({ length: BOXES }, () => {
    const box = document.createElement('div')
    box.className = 'ray'
    box.append(document.createElement('span'))
    return box
  })
  rays.append(...boxes)
  const drawRays = () => {
    const at = moment()
    const seen = ray || picking ? [...styles].filter(([, past]) => past.some((each) => Math.abs(each.at - at) < 0.1)).map(([element]) => element) : []
    if (chosen && !seen.includes(chosen)) seen.unshift(chosen)
    // Every read first, then every write.
    const places = seen.map((element) => ({ element, box: element.getBoundingClientRect() })).filter(({ box }) => box.width && box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < innerWidth)
    boxes.forEach((each, index) => {
      const place = places[index]
      each.hidden = !place
      if (!place) return
      const { element, box } = place
      each.style.cssText = `transform:translate(${box.left}px,${box.top}px);width:${box.width}px;height:${box.height}px`
      const { transform, translate, scale, opacity } = (element as HTMLElement).style
      each.firstElementChild!.textContent = [nameOf(element), transform, translate, scale && `scale ${scale}`, opacity && `opacity ${opacity}`].filter(Boolean).join('  ').replace(/-?\d+\.\d{2,}/g, (value) => Number(value).toFixed(2))
    })
  }

  let before = performance.now()
  let count = 0
  let id = 0
  const frame = (now: number) => {
    id = ask(frame)
    // As the engine counts it.
    const gap = Math.min(now - before, 100) / 1000
    before = now
    if (!held) {
      const live = document.getAnimations().filter((each) => each.playState === 'running' && each.timeline === document.timeline && typeof each.currentTime === 'number')
      if (moved || live.length) clock += gap
      moved = false
      for (const animation of live) browser.set(animation, { at: clock, time: animation.currentTime as number })
      if (++count % 30 === 0) {
        const old = clock - KEEP
        for (const [element, past] of styles) {
          while (past.length > 1 && past[1].at <= old) past.shift()
          if (past.length === 1) styles.delete(element)
        }
        for (const [animation, { at }] of browser) if (at < old) browser.delete(animation)
        stretch()
        if (chosen && !about.contains(root.activeElement)) explain()
      }
    }
    drawRays()
  }
  id = ask(frame)
  document.documentElement.append(host)

  const close = () => {
    if (open !== close) return
    open = null
    if (picking) setPicking(false)
    setHeld(false)
    cancel(id)
    watcher.disconnect()
    if (hooks.tween === listen) hooks.tween = others
    if (speed !== null) configure({ speed })
    for (const type of presses) window.removeEventListener(type, press, true)
    window.removeEventListener('keydown', escape, true)
    // Another tool may have put its own on top since. Then ours stays, and only passes calls on.
    if (window.requestAnimationFrame === askHere) window.requestAnimationFrame = ask
    if (window.cancelAnimationFrame === cancelHere) window.cancelAnimationFrame = cancel
    host.remove()
  }
  open = close
  return close
}
