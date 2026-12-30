import { animate, configure, scope } from '@/lib/wefik/wasp'
import { motion } from '@/lib/wefik/wasp-motion'
import { toKeyframes } from '@/lib/wefik/wasp-native'
import { drag, press, swipe } from '@/lib/wefik/wasp-gesture'
import { chase, elastic, restingPlace, springStep } from '@/lib/wefik/wasp-physics'
import { initWasp, play, presetNamed, presets, readOptions } from '@/lib/wefik/wasp-presets'
import { inView } from '@/lib/wefik/wasp-scroll'
import { canMorph, morph } from '@/lib/wefik/wasp-svg'
import { scramble, splitText, typewrite } from '@/lib/wefik/wasp-text'
import { mockMedia } from '../helpers/match-media'
import { mockObserver } from '../helpers/observer'
import { mockRaf } from '../helpers/raf'

const box = (tag = 'div', html = '') => {
  const element = document.createElement(tag)
  element.innerHTML = html
  document.body.append(element)
  return element
}
let now = 1000
const pass = (raf: ReturnType<typeof mockRaf>, seconds: number) => {
  for (let i = 0; i < Math.round(seconds * 100); i++) raf.frame((now += 10))
}
const pointer = (type: string, x: number, y: number, at: number) => Object.defineProperties(new MouseEvent(type, { clientX: x, clientY: y, bubbles: true }), { pointerId: { value: 1 }, timeStamp: { value: at } })

beforeEach(() => {
  mockMedia({})
  Element.prototype.setPointerCapture = () => {}
})
afterEach(() => {
  configure({ motion: 'auto' })
  document.body.replaceChildren()
})

describe('core additions', () => {
  test('null stands for where it is now, at either end', () => {
    const raf = mockRaf()
    const element = box()
    element.style.opacity = '0.8'
    animate(element, { opacity: [0.2, null] }, { duration: 0.2, ease: 'linear' })
    expect(element.style.opacity).toBe('0.2')
    pass(raf, 0.3)
    expect(element.style.opacity).toBe('0.8')
    animate(element, { opacity: [null, 0] }, { duration: 0.2, ease: 'linear' })
    expect(element.style.opacity).toBe('0.8')
    pass(raf, 0.3)
    expect(element.style.opacity).toBe('0')
  })

  test('motion can be turned off for the whole page, or kept on for tools', async () => {
    const raf = mockRaf()
    const element = box()
    configure({ motion: 'off' })
    await animate(element, { opacity: [0, 1] }).finished
    expect(element.style.opacity).toBe('1')
    mockMedia({ '(prefers-reduced-motion: reduce)': true })
    configure({ motion: 'on' })
    animate(element, { opacity: [0, 1] }).stop()
    expect(raf.pending()).toBe(0)
    expect(element.style.opacity).toBe('0')
  })
})

describe('signature motion', () => {
  const sample = (ease: (t: number) => number) => Array.from({ length: 21 }, (_, i) => ease(i / 20))
  test.each(Object.entries(motion))('%s starts at 0, ends at 1 and has a length', (_, { ease, duration }) => {
    expect(ease(0)).toBeCloseTo(0, 3)
    expect(ease(1)).toBeCloseTo(1, 3)
    expect(duration).toBeGreaterThan(0.1)
    expect(duration).toBeLessThan(1.6)
  })
  test('no two are the same movement under different names', () => {
    const all = Object.entries(motion)
    for (const [a, one] of all) for (const [b, two] of all) {
      if (a >= b) continue
      const apart = Math.max(...sample(one.ease).map((value, i) => Math.abs(value - two.ease(i / 20))), Math.abs(one.duration - two.duration))
      expect(apart, `${a} and ${b}`).toBeGreaterThan(0.05)
    }
  })
  test('only the bouncy ones pass their mark, and precision is even in the middle', () => {
    const peak = (name: keyof typeof motion) => Math.max(...sample(motion[name].ease))
    for (const name of ['pop', 'elastic'] as const) expect(peak(name)).toBeGreaterThan(1.05)
    for (const name of ['fluid', 'glide', 'snap', 'cinematic', 'reveal', 'flow', 'precision'] as const) expect(peak(name)).toBeLessThanOrEqual(1.0001)
    const { ease } = motion.precision
    expect(ease(0.5) - ease(0.4)).toBeCloseTo(ease(0.6) - ease(0.5), 2)
  })
})

describe('physics', () => {
  test('a spring gets there whatever the frame rate, and does not explode on a slow frame', () => {
    for (const delta of [1 / 144, 1 / 60, 0.1]) {
      const state = { value: 0, velocity: 0 }
      for (let time = 0; time < 2; time += delta) springStep(state, 100, delta)
      expect(state.value).toBeCloseTo(100, 1)
    }
  })
  test('a chase keeps its speed when the goal moves, then stops the clock', () => {
    const raf = mockRaf()
    const item = { x: 0 }
    const body = chase(item, { x: 0 })
    body.to({ x: 100 })
    pass(raf, 0.1)
    const on = body.values.x
    body.to({ x: 0 })
    pass(raf, 0.02)
    expect(body.values.x).toBeGreaterThan(on)
    pass(raf, 3)
    expect(item.x).toBe(0)
    expect(raf.pending()).toBe(0)
  })
  test('edges give less the further they are pushed', () => {
    expect(elastic(50, 0, 100)).toBe(50)
    const [a, b] = [elastic(150, 0, 100), elastic(200, 0, 100)]
    expect(a).toBeGreaterThan(100)
    expect(b - a).toBeLessThan(a - 100)
    expect(elastic(150, 0, 100, 0)).toBe(100)
    expect(restingPlace(10, 400)).toBe(110)
  })
})

describe('gestures', () => {
  test('a drag follows the hand, stays inside its bounds and settles on a snap point', () => {
    const raf = mockRaf()
    const element = box()
    const onEnd = vi.fn()
    const stop = drag(element, { axis: 'x', bounds: { left: 0, right: 100 }, snap: { x: [0, 50, 100] }, onEnd })
    element.dispatchEvent(pointer('pointerdown', 0, 0, 0))
    element.dispatchEvent(pointer('pointermove', 40, 30, 400))
    expect(element.style.transform).toBe('translate3d(40px, 0px, 0px)')
    element.dispatchEvent(pointer('pointerup', 40, 30, 2000))
    pass(raf, 2)
    expect(onEnd.mock.calls[0][1].x).toBe(50)
    expect(element.style.transform).toBe('translate3d(50px, 0px, 0px)')
    element.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }))
    pass(raf, 2)
    expect(element.style.transform).toContain('74px')
    stop()
    expect(element.style.cursor).toBe('')
  })
  test('a swipe is quick and long enough; a tap is neither', () => {
    const element = box()
    const [left, right] = [vi.fn(), vi.fn()]
    swipe(element, { left, right })
    const go = (dx: number, time: number) => [pointer('pointerdown', 0, 0, 0), pointer('pointerup', dx, 5, time)].forEach((event) => element.dispatchEvent(event))
    go(-80, 200)
    go(80, 2000)
    go(5, 50)
    expect(left).toHaveBeenCalledTimes(1)
    expect(right).not.toHaveBeenCalled()
  })
  test('pressing works by key too', () => {
    const raf = mockRaf()
    const element = box('button')
    press(element)
    element.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }))
    pass(raf, 1)
    expect(element.style.transform).toBe('scale(0.95)')
    element.dispatchEvent(new KeyboardEvent('keyup', { key: ' ' }))
    pass(raf, 1)
    expect(element.style.transform).toBe('scale(1)')
  })
})

test('native keyframes join the parts of transform, and stretch short lists', () => {
  const element = box()
  expect(toKeyframes(element, { x: [0, 10, 20], rotate: [0, 90], opacity: 1 })).toEqual({ transform: ['translateX(0px) rotate(0deg)', 'translateX(10px) rotate(90deg)', 'translateX(20px) rotate(90deg)'], opacity: [expect.any(String), '1'] })
})

test('icons turn into each other when their paths agree, and say so when they do not', () => {
  const raf = mockRaf()
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  path.setAttribute('d', 'M0 0L10,10')
  expect(canMorph('M0 0L10,10', 'M 0 10 L 10 0')).toBe(false)
  expect(() => morph(path, 'M0 0C1 1 2 2 3 3')).toThrow('same commands')
  morph(path, 'M0 10L10,0', { duration: 0.2, ease: 'linear' })
  pass(raf, 0.1)
  expect(path.getAttribute('d')).toMatch(/^M0 [4-6]/)
  pass(raf, 0.2)
  expect(path.getAttribute('d')).toBe('M0 10L10 0')
})

test.each([['scramble', scramble], ['typewrite', typewrite]] as const)('%s always reads as the whole sentence and leaves the page as it found it', (_, run) => {
  const raf = mockRaf()
  const element = box('p', 'Hello <b>you</b>')
  run(element, { duration: 0.4 })
  pass(raf, 0.2)
  expect(element.firstElementChild!.textContent).toBe('Hello you')
  expect(element.querySelector('[aria-hidden]')!.textContent).not.toBe('Hello you')
  pass(raf, 0.4)
  expect(element.innerHTML).toBe('Hello <b>you</b>')
})

test('inView runs on the way in and the returned function on the way out', () => {
  const observer = mockObserver()
  const element = box()
  const leave = vi.fn()
  const enter = vi.fn(() => leave)
  inView(element, enter, { once: false })
  observer.show(true, element)
  observer.show(true, element)
  observer.show(false, element)
  expect([enter.mock.calls.length, leave.mock.calls.length]).toEqual([1, 1])
})

test('what inView started ends with it: stopped by hand, or with the scope around it', () => {
  const observer = mockObserver()
  const element = box()
  const leave = vi.fn()
  const stop = inView(element, () => leave, { once: false })
  observer.show(true, element)
  stop()
  stop()
  expect(leave).toHaveBeenCalledTimes(1)
  const made = scope(() => void inView(element, () => leave, { once: false }))
  observer.show(true, element)
  made.revert()
  expect(leave).toHaveBeenCalledTimes(2)
})

describe('presets', () => {
  test('there are thirty, in the groups they were promised in', () => {
    const count = (group: string) => Object.values(presets).filter((preset) => preset.group === group).length
    expect(Object.keys(presets)).toHaveLength(30)
    expect(['Entrance', 'Interactive', 'Text', 'Scroll', 'Image', 'SVG'].map(count)).toEqual([8, 6, 5, 5, 3, 3])
    expect(presetNamed('fade-up')).toBe(presets['rise-up'])
  })

  test.each(Object.entries(presets))('%s runs, and leaves nothing behind', (name) => {
    mockRaf()
    vi.stubGlobal('IntersectionObserver', class { observe() {} unobserve() {} disconnect() {} })
    Object.assign(SVGElement.prototype, { getTotalLength: () => 100, getPointAtLength: (x: number) => ({ x, y: 0 }) })
    const parent = box('div', name === 'icon-transition' ? '<button aria-pressed="false"><svg><path d="M0 0L1 1" data-wasp-to="M0 1L1 0"/></svg></button>' : /stroke|travel/.test(name) ? '<svg><path d="M0 0L9 9"/><g data-wasp-traveller></g></svg>' : '<section><p>One</p><p>Two</p></section>')
    const element = parent.querySelector('svg, section') as HTMLElement
    const clean = (html: string) => html.replace(/ style=""/g, '')
    const before = parent.innerHTML
    const made = play(element, name)
    made.revert()
    expect(clean(parent.innerHTML)).toBe(before)
  })

  test('reads its settings from the page and ignores nonsense', () => {
    const element = box()
    for (const [key, value] of Object.entries({ duration: '0.4', delay: 'soon', direction: 'sideways', ease: 'glide', replay: '' })) element.setAttribute(`data-wasp-${key}`, value)
    expect(readOptions(element)).toMatchObject({ duration: 0.4, delay: undefined, direction: undefined, ease: motion.glide.ease, replay: true })
  })

  test('text that is split while initWasp is watching is not taken for presets', async () => {
    const unknown = vi.fn()
    const root = box('div', '<h1>Two words</h1>')
    const { stop } = initWasp({ root, onUnknown: unknown })
    splitText(root.querySelector('h1')!, { chars: true })
    await Promise.resolve()
    expect(unknown).not.toHaveBeenCalled()
    stop()
  })

  test('initWasp starts what is there, what comes later, and lets go of what leaves', async () => {
    mockRaf()
    vi.stubGlobal('IntersectionObserver', class { observe() {} unobserve() {} disconnect() {} })
    const unknown = vi.fn()
    const first = box('div', '<h1 data-wasp="rise-up">Hi</h1><p data-wasp="wobble">?</p>')
    const wasp = initWasp({ onUnknown: unknown })
    const title = first.querySelector('h1')!
    expect(title.style.opacity).toBe('0')
    expect(unknown).toHaveBeenCalledWith('wobble', first.querySelector('p'))
    const later = box('div', '<h2 data-wasp="fade-in">Later</h2>')
    await Promise.resolve()
    const second = later.querySelector('h2')!
    expect(second.style.opacity).toBe('0')
    title.remove()
    await Promise.resolve()
    expect(title.style.opacity).toBe('')
    wasp.stop()
    expect(second.style.opacity).toBe('')
  })

  test('with reduced motion nothing is left hidden', () => {
    mockMedia({ '(prefers-reduced-motion: reduce)': true })
    const observer = mockObserver()
    const element = box('p', 'Words to read')
    for (const name of ['rise-up', 'line-reveal', 'clip-reveal']) {
      const made = scope(() => void play(element, name))
      observer.show(true, element)
      expect(element.style.opacity === '' || element.style.opacity === '1').toBe(true)
      made.revert()
    }
  })
})

describe('letting go of something dragged', () => {
  /** Moves 100 px in 80 ms, waits, and lets go. Gives the speed it is let go with. */
  const speedAfter = (wait: number) => {
    const element = document.body.appendChild(document.createElement('div'))
    element.setPointerCapture = () => {}
    let speed = NaN
    const stop = drag(element, { step: 0, onEnd: ({ velocityX }) => (speed = velocityX) })
    const send = (type: string, clientX: number, at: number) => {
      const event = new MouseEvent(type, { clientX, clientY: 0, button: 0 })
      Object.defineProperty(event, 'timeStamp', { value: at })
      element.dispatchEvent(event)
    }
    send('pointerdown', 0, 1000)
    for (let step = 1; step <= 10; step++) send('pointermove', step * 10, 1000 + step * 8)
    send('pointerup', 100, 1080 + wait)
    stop()
    element.remove()
    return speed
  }

  test('on the move, it is thrown at about the speed of the hand', () => {
    expect(speedAfter(4)).toBeGreaterThan(900)
    expect(speedAfter(4)).toBeLessThan(1300)
  })

  test('after a rest, it stays where it was put', () => {
    expect(Math.abs(speedAfter(250))).toBeLessThan(20)
  })
})
