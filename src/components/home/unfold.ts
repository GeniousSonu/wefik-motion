import { onFrame, onRevert, prefersReducedMotion, scope } from '@/lib/wefik/wasp'
import { chase, restingPlace } from '@/lib/wefik/wasp-physics'

/** From the bottom up, as in the logo. */
export const layers = ['Surfaces', 'Words', 'Motion'] as const
type Layer = 0 | 1 | 2

/** The three places the playhead rests: the page as it is, taken apart, and folded into the mark. */
export const PAGE = 0
export const APART = 0.5
export const MARK = 1

const drawn = 'svg, canvas, img, picture, video, iframe'
const mix = (from: number, to: number, by: number) => from + (to - from) * by
const clamp = (value: number, min = 0, max = 1) => Math.min(Math.max(value, min), max)
const smooth = (value: number) => {
  const t = clamp(value)
  return t * t * t * (t * (t * 6 - 15) + 10)
}

/** What an element shows by itself, without its children. Null is nothing. An element can be a surface and carry words. */
function shows(element: Element, style: CSSStyleDeclaration): Layer[] {
  if (element.matches(drawn)) return [2]
  const painted = style.backgroundImage !== 'none' || !/^(transparent|rgba\(.*, 0\)|.*\/ 0\))$/.test(style.backgroundColor)
  const bordered = ['Top', 'Right', 'Bottom', 'Left'].some((side) => parseFloat(style.getPropertyValue(`border-${side.toLowerCase()}-width`)) > 0)
  const words = [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim())
  const found: Layer[] = []
  // Decoration is what moves on this page: the reeds, the tiles in the headline, the tracks.
  if (painted || bordered || style.boxShadow !== 'none') found.push(element.closest('[aria-hidden="true"]') ? 2 : 0)
  if (words || element.matches('input, textarea')) found.push(1)
  return found
}

/** Copies what is on screen into three sheets of exactly the same size. The page itself is only read. */
function copyPage(sheets: HTMLElement[], scene: HTMLElement) {
  const [width, height] = [document.documentElement.clientWidth, innerHeight]
  const counts = [0, 0, 0]
  const pairs = new Map<Element, Element[]>()
  const standing = new Map<Element, HTMLElement>()
  const pictures: [HTMLCanvasElement, HTMLCanvasElement][] = []
  const roots = [...document.querySelectorAll('.home-header, main > *')].map((root) => ({ root, box: (root.matches('.home-header') ? root.firstElementChild! : root).getBoundingClientRect() }))
  const seen = roots.filter(({ root, box }) => !root.matches('script') && box.height && box.bottom > 0 && box.top < height)

  // Everything is read first and written after, so the browser lays the page out once.
  // Dialogs are left out: this one lies in the page as well.
  const listed = seen.map(({ root }) => [root, ...root.querySelectorAll('*')].filter((element) => !element.closest('dialog')))
  const moulds = seen.map(({ root }) => {
    const mould = root.cloneNode(true) as HTMLElement
    mould.querySelectorAll('dialog').forEach((dialog) => dialog.remove())
    // A copied frame would load its page and run its script again, once for each sheet. It stays as an empty pane.
    mould.querySelectorAll('iframe').forEach((frame) => ['src', 'srcdoc'].forEach((name) => frame.removeAttribute(name)))
    return mould
  })
  const notes = listed.map((elements) =>
    elements.map((element) => {
      const style = getComputedStyle(element)
      const own = element.closest('svg') !== null && !element.matches('svg')
      const moving = style.animationName !== 'none' && !own
      return { layers: own || element.closest('[data-stand]') ? [] : shows(element, style), own, hidden: style.visibility === 'hidden', opacity: moving ? style.opacity : '', transform: moving ? style.transform : '' }
    }),
  )

  // What stands: rows of stems that rise out of the top sheet. Each is a piece of its own in the scene.
  const rows = listed.flat().filter((element) => element.matches('[data-stand]')).map((row) => {
    const box = row.getBoundingClientRect()
    const stems = [...row.children].map((stem) => stem as HTMLElement).map((stem) => ({ stem, left: stem.offsetLeft, wide: stem.offsetWidth, tall: stem.offsetHeight }))
    return { box, stems }
  })
  // The dialog lies inside a paragraph's worth of styles. A sheet starts from those of the page.
  const { fontSize, lineHeight, letterSpacing, fontWeight, color, textAlign } = getComputedStyle(document.body)

  const groups = rows.map(({ box, stems }) => {
    const group = document.createElement('div')
    group.dataset.row = ''
    Object.assign(group.style, { left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px` })
    counts[2] += stems.length
    for (const { stem, left, wide, tall } of stems) {
      const twin = document.createElement('i')
      twin.className = stem.className
      Object.assign(twin.style, { left: `${left}px`, width: `${wide}px`, height: `${tall}px` })
      // The row fades out at both ends, as it does on the page.
      twin.style.setProperty('--ends', String(clamp(Math.min(left, box.width - left) / (box.width * 0.12))))
      twin.style.setProperty('--own', stem.style.transform)
      standing.set(stem, twin)
      group.append(twin)
    }
    scene.append(group)
    return group
  })

  sheets.forEach((sheet, layer) => {
    Object.assign(sheet.style, { fontSize, lineHeight, letterSpacing, fontWeight, color, textAlign })
    seen.forEach(({ root, box }, index) => {
      const copy = moulds[index].cloneNode(true) as HTMLElement
      const originals = listed[index]
      const copies = [copy, ...copy.querySelectorAll('*')] as HTMLElement[]
      copies.forEach((element, at) => {
        const note = notes[index][at]
        const original = originals[at]
        // A second radio of the same name would take the choice from the first, and an address may only be used once.
        for (const name of ['id', 'name', 'for', 'autofocus']) element.removeAttribute(name)
        if (note.own) return
        const mine = note.layers.includes(layer as Layer) && !note.hidden
        element.style.visibility = mine ? 'visible' : 'hidden'
        if (note.opacity) Object.assign(element.style, { animation: 'none', opacity: note.opacity, transform: note.transform })
        if (!mine) return
        counts[layer]++
        if (layer === 1) Object.assign(element.style, { background: 'none', borderColor: 'transparent', boxShadow: 'none', backdropFilter: 'none' })
        if (layer === 0) element.style.color = 'transparent'
        if (original instanceof HTMLTextAreaElement || original instanceof HTMLInputElement) (element as HTMLInputElement).value = layer === 1 ? original.value : ''
        if (layer !== 2) return
        if (original instanceof HTMLCanvasElement) {
          const twin = element as HTMLCanvasElement
          Object.assign(twin, { width: original.width, height: original.height })
          pictures.push([original, twin])
        }
        pairs.set(original, [...(pairs.get(original) ?? []), element])
        if (original.matches('svg')) original.querySelectorAll('*').forEach((part, n) => pairs.set(part, [element.querySelectorAll('*')[n]]))
      })
      const placed = (root.matches('.home-header') ? copy.firstElementChild : copy) as HTMLElement
      Object.assign(placed.style, { position: 'absolute', margin: '0', top: `${box.top}px`, left: `${box.left}px`, width: `${box.width}px`, height: `${box.height}px`, maxWidth: 'none', ...(root.matches('.home-header') && { transform: 'none' }) })
      sheet.append(copy)
    })
  })

  // The page goes on living underneath. Whatever changes there is changed in the copy as well.
  const watch = new MutationObserver((changes) => {
    for (const { target, attributeName } of changes) {
      const original = target as HTMLElement
      standing.get(original)?.style.setProperty('--own', original.style.transform)
      for (const twin of pairs.get(original) ?? []) {
        const value = original.getAttribute(attributeName!)
        if (attributeName !== 'style') twin.setAttribute(attributeName!, value ?? '')
        else {
          const { visibility } = (twin as HTMLElement).style
          twin.setAttribute('style', value ?? '')
          ;(twin as HTMLElement).style.visibility = visibility
        }
      }
    }
  })
  for (const { root } of seen) watch.observe(root, { subtree: true, attributes: true, attributeFilter: ['style', 'd', 'data-active', 'transform'] })
  const redraw = () =>
    pictures.forEach(([from, to]) => {
      const pen = from.width ? to.getContext('2d') : null
      pen?.clearRect(0, 0, to.width, to.height)
      pen?.drawImage(from, 0, 0, to.width, to.height)
    })
  redraw()
  const stop = pictures.length ? onFrame(redraw) : () => {}
  return { width, height, counts, groups, stop: () => (watch.disconnect(), stop()) }
}

export interface Unfolded {
  /** Sends the playhead somewhere, on a spring. */
  to: (place: number) => void
  /** Puts it there at once: on a slider the playhead is in the hand, and a spring would pull it away. */
  hold: (place: number) => void
  /** Folds the page flat again and then says so. */
  close: () => void
  stop: () => void
  counts: number[]
}

/** Takes the page apart inside `stage`. `onPlace` hears where the playhead is; `onClosed`, that the page is whole again. */
export function unfold(stage: HTMLElement, { onPlace, onClosed }: { onPlace: (place: number) => void; onClosed: () => void }): Unfolded {
  const scene = stage.querySelector<HTMLElement>('[data-scene]')!
  const plates = [...stage.querySelectorAll<HTMLElement>('[data-plate]')]
  const part = (name: string) => plates.map((plate) => plate.querySelector<HTMLElement>(`[data-${name}]`)!)
  const [sheets, tints, labels, edges] = [part('sheet'), part('tint'), part('label'), part('edge')]
  const title = stage.querySelector<HTMLElement>('[data-title]')!
  const { width, height, counts, groups, stop } = copyPage(sheets, scene)
  const short = Math.min(width, height)
  const side = short * 0.92
  const radians = (degrees: number) => (degrees * Math.PI) / 180

  // Seen from above and one side. For the mark the angles are those of its diamonds: 36 wide and 16 high.
  const lean = 58
  const turn = width > height ? -30 : -36
  const gap = short * (width > height ? 0.33 : 0.44)
  const wide = width * Math.cos(radians(turn)) + height * Math.sin(radians(-turn))
  const high = (width * Math.sin(radians(-turn)) + height * Math.cos(radians(turn))) * Math.cos(radians(lean)) + gap * 2 * Math.sin(radians(lean))
  const apart = Math.min((width * 0.94) / wide, (height * 0.79) / high)
  const mark = Math.min(width * 0.62, height * 0.6) / (side * Math.SQRT2)

  Object.assign(scene.style, { width: `${width}px`, height: `${height}px` })
  labels.forEach((label, index) => {
    label.style.fontSize = `${Math.min(13 / apart, short * 0.05)}px`
    label.textContent = `${layers[index]} · ${counts[index]}`
  })

  let closing = false
  let finished = false
  let place = PAGE
  const view = { turn: 0, lean: 0 }
  let made: ReturnType<typeof parts> | null = null

  /** Only the scene: turning it is one transform, and the sheets need not know. */
  function pose() {
    const open = smooth(place * 2)
    const folded = smooth(place * 2 - 1)
    const free = open * (1 - folded)
    const [rx, rz] = [open * mix(lean, 63.6, folded) + view.lean * free, open * mix(turn, -45, folded) + view.turn * free]
    const scale = mix(mix(1, apart, open), mark, folded)
    // The controls lie along the bottom, so the scene moves up a little to stay in the middle of what is left.
    const rise = -height * mix(0.05 * open, 0.09, folded)
    scene.style.transform = `translateY(${rise}px) perspective(${mix(2400, 40000, folded)}px) scale(${scale}) rotateX(${rx}deg) rotateZ(${rz}deg)`
  }
  // Styles go straight to the few elements that wear them. A variable on a sheet would make the browser look again at
  // everything copied into it, on every frame.
  function draw() {
    const open = smooth(place * 2)
    const folded = smooth(place * 2 - 1)
    const depth = open * mix(gap, side * 0.351, folded)
    const clip = folded ? `inset(${((height - side) / 2) * folded}px ${((width - side) / 2) * folded}px)` : 'none'
    plates.forEach((plate, index) => {
      plate.style.transform = `translateZ(${(index - 1) * depth}px)`
      plate.style.clipPath = clip
      plate.style.opacity = String(mix(1, [1, 0.6, 0.3][index], folded))
      edges[index].style.opacity = String(open)
      sheets[index].style.opacity = String(1 - smooth(folded * 1.6))
      tints[index].style.opacity = String(folded)
      labels[index].style.opacity = String(open * (1 - folded))
    })
    for (const group of groups) {
      group.style.transform = `translateZ(${depth + 0.5}px)`
      group.style.setProperty('--stand', String(smooth(place * 2.6 - 0.3) * (1 - folded)))
      group.style.setProperty('--fade', String(1 - smooth(folded * 1.6)))
    }
    title.style.opacity = String(smooth(folded * 3 - 2))
    pose()
    onPlace(place)
  }
  const finish = () => {
    if (finished) return
    finished = true
    onClosed()
  }

  function parts() {
    const head = chase({ place: 0 }, { place: PAGE as number }, { stiffness: 24, damping: 9.4 }, (now) => {
      const next = clamp(now.place, 0, 1.02)
      if (next !== place) {
        place = next
        draw()
      }
      // The last hair of a spring is long and nobody sees it.
      if (closing && place < 0.004) finish()
    })
    const orbit = chase({ turn: 0, lean: 0 }, { turn: 0, lean: 0 }, { stiffness: 60, damping: 13 }, (now) => {
      Object.assign(view, now)
      pose()
    })

    const goal = { turn: 0, lean: 0 }
    const turnTo = (next: { turn: number; lean: number }) => orbit.to(Object.assign(goal, { turn: clamp(next.turn, -62, 78), lean: clamp(next.lean, -30, 24) }))
    let grip: { x: number; y: number; at: number; speedX: number; speedY: number } | null = null
    let touched = false
    const down = (event: PointerEvent) => {
      if (event.button) return
      touched = true
      stage.setPointerCapture(event.pointerId)
      grip = { x: event.clientX, y: event.clientY, at: event.timeStamp, speedX: 0, speedY: 0 }
    }
    const move = (event: PointerEvent) => {
      // The reeds behind the headline still feel the pointer, wherever they are now.
      const field = [...document.querySelectorAll('main > section')].find((section) => section.getBoundingClientRect().bottom > 0)
      field?.dispatchEvent(new PointerEvent('pointermove', { clientX: event.clientX, clientY: event.clientY }))
      if (!grip) return
      const [x, y, seconds] = [event.clientX - grip.x, event.clientY - grip.y, Math.max(event.timeStamp - grip.at, 8) / 1000]
      grip = { x: event.clientX, y: event.clientY, at: event.timeStamp, speedX: grip.speedX * 0.6 + (x / seconds) * 0.4, speedY: grip.speedY * 0.6 + (y / seconds) * 0.4 }
      turnTo({ turn: goal.turn - x * 0.32, lean: goal.lean - y * 0.24 })
    }
    const up = () => {
      if (grip) turnTo({ turn: restingPlace(goal.turn, -grip.speedX * 0.32, 5), lean: restingPlace(goal.lean, -grip.speedY * 0.24, 7) })
      grip = null
    }
    const wheel = (event: WheelEvent) => {
      // The page must not slide away under its own copy, so the wheel turns the playhead.
      event.preventDefault()
      touched = true
      if (!closing) to(clamp(wanted + event.deltaY * 0.0006, 0.12, 1))
    }
    const keys = (event: KeyboardEvent) => {
      const by = ({ ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, 9], ArrowDown: [0, -9] } as Record<string, [number, number]>)[event.key]
      if (!by || event.target !== stage) return
      event.preventDefault()
      touched = true
      turnTo({ turn: goal.turn + by[0], lean: goal.lean + by[1] })
    }
    stage.addEventListener('pointerdown', down)
    stage.addEventListener('pointermove', move)
    stage.addEventListener('keydown', keys)
    for (const end of ['pointerup', 'pointercancel'] as const) stage.addEventListener(end, up)
    const dialog = stage.closest('dialog')!
    dialog.addEventListener('wheel', wheel, { passive: false })
    onRevert(() => {
      stage.removeEventListener('pointerdown', down)
      stage.removeEventListener('pointermove', move)
      stage.removeEventListener('keydown', keys)
      for (const end of ['pointerup', 'pointercancel'] as const) stage.removeEventListener(end, up)
      dialog.removeEventListener('wheel', wheel)
    })
    // Until someone takes hold of it, it sways a little, so it is plain that it is there and not a picture.
    if (!prefersReducedMotion()) {
      let time = 0
      onRevert(
        onFrame((delta) => {
          if (touched || closing || place < 0.4) return
          time += delta
          turnTo({ turn: Math.sin(time * 0.7) * 9, lean: Math.sin(time * 0.5) * 4 })
        }),
      )
    }

    let wanted: number = PAGE
    const to = (next: number) => {
      wanted = next
      head.to({ place: next })
    }
    const hold = (next: number) => {
      wanted = next
      touched = true
      head.set({ place: next })
    }
    return { to, hold, level: () => orbit.to(Object.assign(goal, { turn: 0, lean: 0 })) }
  }

  const all = scope(() => {
    made = parts()
  })
  draw()
  return {
    counts,
    to: (next) => made!.to(next),
    hold: (next) => {
      if (!closing) made!.hold(next)
    },
    close: () => {
      closing = true
      made!.level()
      made!.to(PAGE)
      if (place < 0.004) finish()
    },
    stop: () => {
      stop()
      all.revert()
      sheets.forEach((sheet) => sheet.replaceChildren())
      groups.forEach((group) => group.remove())
    },
  }
}
