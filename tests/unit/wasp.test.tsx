import { render } from '@testing-library/react'
import { useWasp } from '@/hooks/wefik/use-wasp'
import { animate, configure, cubicBezier, eases, enter, mix, onFrame, responsive, scope, set, spring, stagger, steps, timeline, toLinear, toEase } from '@/lib/wefik/wasp'
import { onScroll, resolveEdge, smoothScroll } from '@/lib/wefik/wasp-scroll'
import { splitText } from '@/lib/wefik/wasp-text'
import { mockMedia } from '../helpers/match-media'
import { mockRaf } from '../helpers/raf'

const box = () => {
  const element = document.createElement('div')
  document.body.append(element)
  return element
}
/** Runs frames until `seconds` have passed. */
let now = 1000
const pass = (raf: ReturnType<typeof mockRaf>, seconds: number) => {
  for (let i = 0; i < Math.round(seconds * 100); i++) raf.frame((now += 10))
}

beforeEach(() => mockMedia({}))
afterEach(() => document.body.replaceChildren())

describe('easing', () => {
  test.each(Object.entries(eases))('%s starts at 0 and ends at 1', (_, ease) => {
    expect(ease(0)).toBeCloseTo(0, 5)
    expect(ease(1)).toBeCloseTo(1, 5)
  })

  test('cubicBezier matches CSS: a straight curve is linear and ease is not', () => {
    expect(cubicBezier(0, 0, 1, 1)(0.3)).toBeCloseTo(0.3, 3)
    expect(cubicBezier(0.25, 0.1, 0.25, 1)(0.5)).toBeCloseTo(0.8024, 3)
  })

  test.each([
    [{ stiffness: 170, damping: 8 }, true],
    [{ stiffness: 100, damping: 20 }, false],
    [{ stiffness: 100, damping: 40 }, false],
  ])('a spring %o has settled by the end of its own duration', (options, overshoots) => {
    const curve = spring(options)
    expect(curve(0.999)).toBeCloseTo(1, 1)
    const peak = Math.max(...Array.from({ length: 200 }, (_, i) => curve(i / 200)))
    expect(peak > 1.001).toBe(overshoots)
  })

  test('steps jump, and any curve can be written for CSS', () => {
    expect([0, 0.24, 0.26, 1].map(steps(4))).toEqual([0, 0, 0.25, 1])
    expect(toLinear('linear', 2)).toBe('linear(0, 0.5, 1)')
  })
})

test.each([
  ['0px', '100px', 0.25, '25px'],
  ['0', '50%', 0.5, '25%'],
  ['50%', '0px', 1, '0%'],
  ['10px', '50%', 0.5, 'calc(10px * 0.5 + 50% * 0.5)'],
  ['none', 'blur(8px)', 0.5, 'blur(4px)'],
  ['brightness(2)', 'none', 0.5, 'brightness(1.5)'],
  ['inset(0% 100% 0% 0%)', 'inset(0% 0% 0% 0%)', 0.25, 'inset(0% 75% 0% 0%)'],
  ['none', 'block', 0.6, 'block'],
])('mix %s to %s at %d gives %s', (from, to, progress, result) => {
  expect(mix(from, to)(progress)).toBe(result)
})

test('colours blend in any notation and end on the exact value asked for', () => {
  const blend = mix('red', 'var(--brand)', true)
  expect(blend(0.25)).toBe('color-mix(in oklab, red 75%, var(--brand))')
  expect(blend(1)).toBe('var(--brand)')
})

describe('animate', () => {
  test('moves transform parts apart from each other and finishes on the value', async () => {
    const raf = mockRaf()
    const element = box()
    const onComplete = vi.fn()
    const motion = animate(element, { x: [0, 100], opacity: [0, 1] }, { duration: 1, ease: 'linear', onComplete })
    expect(element.style.opacity).toBe('0')
    pass(raf, 0.5)
    expect(parseFloat(/translate3d\((.*?)px/.exec(element.style.transform)![1])).toBeCloseTo(50, -1)
    animate(element, { rotate: 90 }, { duration: 0.1 })
    pass(raf, 0.7)
    expect(element.style.transform).toBe('translate3d(100px, 0px, 0px) rotate(90deg)')
    expect(onComplete).toHaveBeenCalledTimes(1)
    await motion.finished
    expect(raf.pending()).toBe(0)
  })

  test('counts a plain object', () => {
    const raf = mockRaf()
    const counter = { value: 0 }
    animate(counter, { value: 200 }, { duration: 1, ease: 'linear' })
    pass(raf, 1.1)
    expect(counter.value).toBe(200)
  })

  test('staggers, and every lap of a loop starts from the beginning', () => {
    const raf = mockRaf()
    const items = [box(), box()]
    const motion = animate(items, { opacity: [0, 1] }, { duration: 0.5, stagger: 0.5, ease: 'linear', repeat: Infinity })
    pass(raf, 0.4)
    expect(items[1].style.opacity).toBe('0')
    pass(raf, 0.55)
    expect(Number(items[1].style.opacity)).toBeGreaterThan(0.8)
    pass(raf, 0.15)
    expect(items[1].style.opacity).toBe('0')
    expect(Number(items[0].style.opacity)).toBeLessThan(0.3)
    motion.stop()
    expect(raf.pending()).toBe(0)
  })

  test('plays back to the start, and revert puts the original style back', () => {
    const raf = mockRaf()
    const element = box()
    element.style.opacity = '0.4'
    const motion = animate(element, { opacity: 1, y: 20 }, { duration: 0.5 })
    pass(raf, 0.3)
    expect(Number(element.style.opacity)).toBeGreaterThan(0.8)
    motion.reverse()
    pass(raf, 0.5)
    expect(element.style.opacity).toBe('0.4')
    expect(motion.time).toBe(0)
    motion.revert()
    expect(element.style.opacity).toBe('0.4')
    expect(element.style.transform).toBe('')
  })

  test('with reduced motion it goes straight to the end, and loops rest', async () => {
    mockMedia({ '(prefers-reduced-motion: reduce)': true })
    const raf = mockRaf()
    const [once, forever] = [box(), box()]
    const onComplete = vi.fn()
    await animate(once, { opacity: [0, 1] }, { onComplete }).finished
    expect(once.style.opacity).toBe('1')
    expect(onComplete).toHaveBeenCalled()
    animate(forever, { rotate: [0, 360] }, { repeat: Infinity })
    expect(raf.pending()).toBe(0)
  })
})

test.each([
  ['start', [0, 1, 2, 3, 4]],
  ['end', [4, 3, 2, 1, 0]],
  ['center', [2, 1, 0, 1, 2]],
  ['edges', [0, 1, 2, 1, 0]],
  [1, [1, 0, 1, 2, 3]],
] as const)('stagger from %s', (from, order) => {
  expect([0, 1, 2, 3, 4].map((index) => stagger(1, { from })(index, 5))).toEqual(order)
})

test('a random stagger uses every place once', () => {
  const pick = stagger(1, { from: 'random' })
  expect([0, 1, 2, 3].map((index) => pick(index, 4)).sort()).toEqual([0, 1, 2, 3])
})

test('an element that starts out scaled can be brought to its full size', () => {
  const element = box()
  element.style.transform = 'matrix(0.8, 0, 0, 0.8, 0, 0)'
  const grow = animate(element, { scale: 1 }, { duration: 1, ease: 'linear', autoplay: false })
  grow.progress(0.5)
  expect(element.style.transform).toBe('scale(0.9)')
  grow.progress(1)
  expect(element.style.transform).toBe('scale(1)')
})

describe('timeline', () => {
  test('places steps after, with and around each other', () => {
    const [a, b, c, d] = [box(), box(), box(), box()]
    const show = { opacity: [0, 1] }
    const line = timeline({ autoplay: false, defaults: { duration: 1, ease: 'linear' } })
      .to(a, show)
      .label('mid')
      .to(b, show, { at: '<0.5' })
      .to(c, show, { at: '-=0.5' })
      .to(d, show, { at: 'mid+=0.25' })
    // a 0-1, b 0.5-1.5, c 1-2, d 1.25-2.25
    expect(line.duration).toBeCloseTo(2.25)
    line.seek(1.25)
    expect([a, b, c, d].map((item) => Number(item.style.opacity))).toEqual([1, 0.75, 0.25, 0])
    line.seek(0.25)
    expect([a, b, c, d].map((item) => Number(item.style.opacity))).toEqual([0.25, 0, 0, 0])
  })

  test('two steps on one property hand over cleanly in both directions', () => {
    const element = box()
    const line = timeline({ autoplay: false, defaults: { duration: 1, ease: 'linear' } })
      .to(element, { x: 100 })
      .to(element, { x: 50 })
    line.seek(2)
    expect(element.style.transform).toContain('translate3d(50px')
    line.seek(0.5)
    expect(element.style.transform).toContain('translate3d(50px')
    line.seek(1.5)
    expect(element.style.transform).toContain('translate3d(75px')
  })

  test('call runs once going forward and again after a rewind; set is undone by one', () => {
    const element = box()
    const work = vi.fn()
    const line = timeline({ autoplay: false }).to(element, { opacity: [0, 1] }, { duration: 1 }).set(element, { color: 'red' }).call(work)
    line.seek(0.5)
    expect(work).not.toHaveBeenCalled()
    line.seek(1)
    line.seek(1)
    expect(work).toHaveBeenCalledTimes(1)
    expect(element.style.color).toBe('red')
    line.seek(0.2)
    expect(element.style.color).not.toBe('red')
    line.seek(1)
    expect(work).toHaveBeenCalledTimes(2)
  })

  test('names a missing label, and starts by itself', async () => {
    const raf = mockRaf()
    expect(() => timeline({ autoplay: false }).to(box(), { x: 1 }, { at: 'nowhere' })).toThrow('nowhere')
    const line = timeline().to(box(), { opacity: [0, 1] }, { duration: 0.2 })
    expect(line.playing).toBe(false)
    await Promise.resolve()
    expect(line.playing).toBe(true)
    pass(raf, 0.3)
    expect(line.progress()).toBe(1)
  })
})

describe('scopes', () => {
  test('selectors stay inside the root, and revert undoes everything', () => {
    mockRaf()
    const [inside, outside] = [box(), box()]
    inside.innerHTML = '<i></i>'
    outside.innerHTML = '<i></i>'
    const made = scope(() => {
      enter('i', 'rise')
      set('i', { color: 'red' })
    }, inside)
    expect((inside.firstChild as HTMLElement).style.color).toBe('red')
    expect(outside.innerHTML).toBe('<i></i>')
    made.revert()
    expect((inside.firstChild as HTMLElement).getAttribute('style') || '').toBe('')
  })

  test('a timeline first used inside responsive outlives the query that used it', () => {
    const element = box()
    const media = mockMedia({ '(min-width: 768px)': true })
    const line = timeline({ autoplay: false, defaults: { ease: 'linear' } }).to(element, { opacity: [0, 1] }, { duration: 1 })
    responsive({ '(min-width: 768px)': () => void line.progress(0.25) })
    expect(element.style.opacity).toBe('0.25')
    media.set('(min-width: 768px)', false)
    line.progress(0.5)
    expect(element.style.opacity).toBe('0.5')
  })

  test('responsive sets up and reverts as the query changes', () => {
    const media = mockMedia({ '(min-width: 768px)': false })
    const element = box()
    const stop = responsive({ '(min-width: 768px)': () => void set(element, { color: 'red' }) })
    expect(element.style.color).toBe('')
    media.set('(min-width: 768px)', true)
    expect(element.style.color).toBe('red')
    media.set('(min-width: 768px)', false)
    expect(element.style.color).toBe('')
    stop()
    expect(media.listenerCount('(min-width: 768px)')).toBe(0)
  })

  test('useWasp cleans up when the component leaves', () => {
    const raf = mockRaf()
    function Card() {
      const root = useWasp<HTMLDivElement>(() => void animate('p', { x: [0, 10] }, { repeat: Infinity }))
      return (
        <div ref={root}>
          <p>Hi</p>
        </div>
      )
    }
    const { unmount } = render(<Card />)
    expect(raf.pending()).toBe(1)
    unmount()
    expect(raf.pending()).toBe(0)
  })
})

describe('scroll', () => {
  test('edges are read as element edge, then view line', () => {
    const place = { start: 1000, size: 200 }
    expect(resolveEdge('top bottom', place, 800)).toBe(200)
    expect(resolveEdge('center 25%', place, 800)).toBe(900)
    expect(resolveEdge('+=600', place, 800, 300)).toBe(900)
  })

  /** A scrolling box 100 tall, holding 1000 of content, with an element at 500. */
  function stage() {
    const root = box()
    root.style.overflowY = 'auto'
    const element = document.createElement('p')
    root.append(element)
    const fix = (node: HTMLElement, values: Record<string, unknown>) => Object.entries(values).forEach(([key, value]) => Object.defineProperty(node, key, { value, configurable: true }))
    fix(root, { clientHeight: 100, scrollHeight: 1000 })
    fix(element, { offsetTop: 500, offsetHeight: 100, offsetParent: root })
    return { root, element }
  }

  test('scrubs with the scrollbar, and tells when it enters and leaves', () => {
    const raf = mockRaf()
    const { root, element } = stage()
    const target = box()
    const seen: string[] = []
    const trigger = onScroll({
      trigger: element,
      scrub: true,
      animation: animate(target, { opacity: [0, 1] }, { ease: 'linear', autoplay: false }),
      onEnter: () => seen.push('enter'),
      onLeave: () => seen.push('leave'),
      onEnterBack: () => seen.push('back'),
      onLeaveBack: () => seen.push('out'),
    })
    expect([trigger.start, trigger.end]).toEqual([400, 600])
    const to = (top: number) => {
      root.scrollTop = top
      root.dispatchEvent(new Event('scroll'))
      pass(raf, 0.02)
    }
    to(450)
    expect(target.style.opacity).toBe('0.25')
    to(700)
    expect(target.style.opacity).toBe('1')
    to(500)
    to(0)
    expect(target.style.opacity).toBe('0')
    expect(seen).toEqual(['enter', 'leave', 'back', 'out'])
    trigger.stop()
    to(500)
    expect(target.style.opacity).toBe('0')
  })

  test('smooth scrolling eases the wheel, and gives way to anything else that scrolls', () => {
    const raf = mockRaf()
    const { root } = stage()
    const smooth = smoothScroll({ scroller: root })
    root.dispatchEvent(new WheelEvent('wheel', { deltaY: 200, cancelable: true }))
    pass(raf, 0.05)
    expect(root.scrollTop).toBeGreaterThan(0)
    expect(root.scrollTop).toBeLessThan(200)
    pass(raf, 2)
    expect(root.scrollTop).toBe(200)
    root.scrollTop = 600
    root.dispatchEvent(new Event('scroll'))
    pass(raf, 0.5)
    expect(root.scrollTop).toBe(600)
    smooth.scrollTo(100, { duration: 0.2 })
    pass(raf, 0.4)
    expect(root.scrollTop).toBe(100)
    smooth.stop()
    const turn = new WheelEvent('wheel', { deltaY: 200, cancelable: true })
    root.dispatchEvent(turn)
    expect(turn.defaultPrevented).toBe(false)
  })
})

test('split text reads as one sentence, keeps joined scripts whole, and can be put back', () => {
  const element = box()
  element.innerHTML = 'Hi <b>you</b> বাংলা'
  const split = splitText(element, { chars: true, mask: true })
  expect(split.words).toHaveLength(3)
  expect(split.chars.map((char) => char.textContent)).toEqual(['H', 'i', 'y', 'o', 'u', 'বাংলা'])
  expect(element.querySelector('[aria-hidden]')!.textContent).toBe('Hi you বাংলা')
  expect(element.firstChild!.textContent).toBe('Hi you বাংলা')
  split.revert()
  expect(element.innerHTML).toBe('Hi <b>you</b> বাংলা')
})

test('a spring can be written as text, and an unknown name falls back to the default curve', () => {
  expect(toEase('spring(180, 12)')(0.3)).toBeCloseTo(spring({ stiffness: 180, damping: 12 })(0.3), 6)
  expect(toEase('spring(180, 12)').duration).toBeGreaterThan(0.5)
  expect(toEase('nonsense' as 'out')(0.3)).toBe(eases.sting(0.3))
})

test('holding the clock still does not hold up what is tied to the scrollbar', () => {
  const raf = mockRaf()
  const seen: number[][] = []
  configure({ speed: 0 })
  const stop = onFrame((delta, real) => seen.push([delta, real]))
  pass(raf, 0.03)
  stop()
  configure({ speed: 1 })
  expect(seen.length).toBeGreaterThan(1)
  for (const [delta, real] of seen) {
    expect(delta).toBe(0)
    expect(real).toBeGreaterThan(0)
  }
})

test('a function given to onFrame inside a scope stops with it, and one from outside goes on', () => {
  const raf = mockRaf()
  const [inside, outside] = [vi.fn(), vi.fn()]
  const stop = onFrame(outside)
  const made = scope(() => void onFrame(inside))
  pass(raf, 0.05)
  made.revert()
  pass(raf, 0.05)
  expect([inside.mock.calls.length, outside.mock.calls.length]).toEqual([5, 10])
  stop()
  expect(raf.pending()).toBe(0)
})

test('undoing the scope a scroll trigger was made in leaves the triggers of others working', () => {
  const raf = mockRaf()
  const moved = vi.fn()
  onScroll({ trigger: box(), onUpdate: moved })
  const made = scope(() => void onScroll({ trigger: box() }))
  made.revert()
  window.dispatchEvent(new Event('resize'))
  expect(raf.pending()).toBe(1)
  pass(raf, 0.05)
})

test('starting many elements reads them all before it changes any, so the styles are worked out once', () => {
  const raf = mockRaf()
  const boxes = Array.from({ length: 5 }, box)
  const order: string[] = []
  const real = window.getComputedStyle
  vi.stubGlobal('getComputedStyle', (element: Element) => (order.push('read'), real(element)))
  const put = vi.spyOn(CSSStyleDeclaration.prototype, 'setProperty').mockImplementation(function (this: CSSStyleDeclaration) {
    order.push('write')
  })
  const turned = boxes.map((element) => vi.spyOn(element.style, 'transform', 'set').mockImplementation(() => void order.push('write')))
  const tidy = () => order.join(' ').replace(/(\w+)( \1)+/g, '$1')
  // The opening value, and then the first frame of values that start from where things are.
  const first = animate(boxes, { x: [40, 0] })
  expect(tidy()).toBe('read write')
  first.stop()
  order.length = 0
  animate(boxes, { opacity: 0.5, color: 'red' })
  pass(raf, 0.01)
  expect(tidy()).toBe('read write')
  put.mockRestore()
  turned.forEach((each) => each.mockRestore())
})

test('every part of a transform has its own unit, and they are written in one order', () => {
  const element = box()
  set(element, { scaleY: 3, scaleX: 2, scale: 1.5, skewY: 7, skewX: 6, rotate: 5, rotateY: 4, rotateX: 3, z: 3, y: 2, x: 1, perspective: 800 })
  expect(element.style.transform).toBe('perspective(800px) translate3d(1px, 2px, 3px) rotateX(3deg) rotateY(4deg) rotate(5deg) skewX(6deg) skewY(7deg) scale(1.5) scaleX(2) scaleY(3)')
})
