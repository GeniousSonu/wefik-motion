import { animate, eases, hooks, spring } from '@/lib/wefik/wasp'
import { codeOf, timeMachine } from '@/lib/wefik/wasp-time'
import { mockMedia } from '../helpers/match-media'
import { mockRaf } from '../helpers/raf'

beforeEach(() => {
  mockMedia({})
  mockRaf()
  document.getAnimations = () => []
})
afterEach(() => document.body.replaceChildren())

const row = (className: string) => {
  const element = document.createElement('div')
  element.className = className
  document.body.append(element)
  return element
}

test('the code does what the original does', () => {
  const box = row('box')
  expect(codeOf([box], { x: 100 }, { duration: 0 })).toBe("animate('.box', { x: 100 }, { duration: 0 })")
  expect(codeOf([box], { '--glow': 1, 'background-color': 'red', y: [null, 4] }, { ease: [0.1, 0, 1, 1], yoyo: false, delay: 0, repeat: Infinity })).toBe("animate('.box', { '--glow': 1, 'background-color': 'red', y: [null, 4] }, { ease: [0.1, 0, 1, 1], repeat: Infinity })")
  expect(codeOf([box], { x: 1 }, { ease: eases.strike })).toContain("ease: 'strike'")
  expect(codeOf([box], { x: 1 }, { ease: spring(), onComplete: () => {} })).toMatch(/^\/\/ Take ease and onComplete from your own code: they are functions\.\nanimate\('\.box', \{ x: 1 \}\)$/)
})

test('the selector names all of the targets, and where it can, no others', () => {
  const [one, two] = [row('card first md:wide'), row('card')]
  expect(codeOf([one, two], { x: 1 }, {})).toBe("animate('.card', { x: 1 })")
  row('tile big')
  const [three, four] = [row('tile small'), row('tile small')]
  expect(codeOf([three, four], { x: 1 }, {})).toBe("animate('.small', { x: 1 })")
  expect(codeOf([{ value: 1 }], { value: 2 }, {})).toBe('animate(thing, { value: 2 })')
})

test('another listener is still told, and is back when this one closes', () => {
  const other = vi.fn()
  hooks.tween = other
  const close = timeMachine()
  animate(row('box'), { x: 1 }, { autoplay: false })
  expect(other).toHaveBeenCalledTimes(1)
  close()
  expect(hooks.tween).toBe(other)
  hooks.tween = undefined
})
