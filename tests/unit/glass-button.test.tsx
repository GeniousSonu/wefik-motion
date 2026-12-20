import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { GlassButton } from '@/components/ui/glass-button'
import { useRefraction } from '@/hooks/wefik/use-refraction'
import { hydrationErrors } from '../helpers/hydrate'
import { mockMedia } from '../helpers/match-media'

vi.mock('@/hooks/wefik/use-refraction', () => ({ useRefraction: vi.fn(() => ({ url: 'data:x', scale: 4, width: 20, height: 20 })) }))

const REDUCE = '(prefers-reduced-motion: reduce)'
const button = () => screen.getByRole('button', { name: 'Save' })

beforeEach(() => mockMedia({ [REDUCE]: false }))

test('is a button of type button that clicks', async () => {
  const onClick = vi.fn()
  render(<GlassButton onClick={onClick}>Save</GlassButton>)
  expect(button()).toHaveAttribute('type', 'button')
  await userEvent.click(button())
  expect(onClick).toHaveBeenCalledTimes(1)
})

test('disabled does not click', async () => {
  const onClick = vi.fn()
  render(<GlassButton disabled onClick={onClick}>Save</GlassButton>)
  await userEvent.click(button())
  expect(onClick).not.toHaveBeenCalled()
})

test.each([
  ['pointerUp', 'pointerDown'],
  ['pointerCancel', 'pointerDown'],
  ['pointerLeave', 'pointerDown'],
  ['blur', 'pointerDown'],
] as const)('%s ends a press', (end, start) => {
  render(<GlassButton>Save</GlassButton>)
  fireEvent[start](button())
  expect(button()).toHaveAttribute('data-pressed', 'true')
  fireEvent[end](button())
  expect(button()).toHaveAttribute('data-pressed', 'false')
})

test.each([' ', 'Enter'])('holding %j presses, releasing lets go', (key) => {
  render(<GlassButton>Save</GlassButton>)
  fireEvent.keyDown(button(), { key })
  expect(button()).toHaveAttribute('data-pressed', 'true')
  fireEvent.keyUp(button(), { key })
  expect(button()).toHaveAttribute('data-pressed', 'false')
})

test('is a lens where refraction is available, with some frost so the label stays readable', () => {
  render(<GlassButton>Save</GlassButton>)
  const glass = button().querySelector<HTMLElement>('[data-glass]')!
  expect(glass).toHaveAttribute('data-glass', 'refract')
  expect(glass.querySelector<HTMLElement>('[data-layer=backdrop]')!.style.backdropFilter).toContain('blur(5px)')
})

test('refract={false} keeps it frosted', () => {
  render(<GlassButton refract={false}>Save</GlassButton>)
  expect(button().querySelector('[data-glass]')).toHaveAttribute('data-glass', 'lite')
  expect(vi.mocked(useRefraction)).toHaveBeenLastCalledWith(expect.anything(), expect.objectContaining({ enabled: false }))
})

test('squashes wide and flat while pressed, and springs back when let go', () => {
  render(<GlassButton>Save</GlassButton>)
  fireEvent.pointerDown(button())
  expect(button().style.transform).toBe('scale(1.06, 0.9)')
  fireEvent.pointerUp(button())
  expect(button().style.transform).toBe('scale(1)')
  expect(button().style.transition).toContain('linear(')
})

test('reduced motion leaves it still', () => {
  mockMedia({ [REDUCE]: true })
  render(<GlassButton>Save</GlassButton>)
  fireEvent.pointerDown(button())
  expect(button().style.transform).toBe('')
})

test('size and shape are exposed', () => {
  render(<GlassButton size="lg" shape="rounded">Save</GlassButton>)
  expect(button()).toHaveAttribute('data-size', 'lg')
  expect(button()).toHaveAttribute('data-shape', 'rounded')
})

test('idle: no animation frames and no window listeners; reduced motion turns it off', () => {
  mockMedia({ [REDUCE]: true })
  const frames = vi.spyOn(window, 'requestAnimationFrame')
  const listeners = vi.spyOn(window, 'addEventListener')
  render(<GlassButton>Save</GlassButton>)
  expect(frames).not.toHaveBeenCalled()
  expect(listeners).not.toHaveBeenCalled()
  expect(button()).toHaveAttribute('data-motion', 'off')
})

test('hydrates without a mismatch', async () => {
  expect(await hydrationErrors(<GlassButton>Save</GlassButton>)).toEqual([])
})

test('pressing glows through an overlay, not a filter, so the glass behind keeps showing', () => {
  render(<GlassButton>Save</GlassButton>)
  fireEvent.pointerDown(button())
  expect(button().className).not.toMatch(/brightness|blur/)
  expect(button().querySelector('[data-slot=press-glow]')).not.toBeNull()
})
