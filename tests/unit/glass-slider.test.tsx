import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { fillPercent, GlassSlider } from '@/components/ui/glass-slider'
import { hydrationErrors } from '../helpers/hydrate'
import { mockMedia } from '../helpers/match-media'

const REDUCE = '(prefers-reduced-motion: reduce)'
const input = () => screen.getByRole('slider')
const fill = () => input().closest<HTMLElement>('[data-slot=glass-slider]')!.style.getPropertyValue('--glass-fill')

beforeEach(() => mockMedia({ [REDUCE]: false }))

test('is a slider with an accessible name', () => {
  render(<GlassSlider aria-label="Volume" />)
  expect(screen.getByRole('slider', { name: 'Volume' })).toBeInTheDocument()
})

test('uncontrolled: starts at defaultValue and follows changes', () => {
  const onChange = vi.fn()
  render(<GlassSlider aria-label="Volume" defaultValue={25} onChange={onChange} />)
  expect(fill()).toBe('25%')
  fireEvent.change(input(), { target: { value: '60' } })
  expect(fill()).toBe('60%')
  expect(onChange).toHaveBeenCalledTimes(1)
})

test('controlled: follows the value prop', () => {
  function Controlled() {
    const [value, setValue] = useState(10)
    return (
      <>
        <GlassSlider aria-label="Volume" value={value} onChange={() => {}} />
        <button onClick={() => setValue(80)}>set</button>
      </>
    )
  }
  render(<Controlled />)
  expect(fill()).toBe('10%')
  fireEvent.click(screen.getByText('set'))
  expect(fill()).toBe('80%')
})

test.each([
  [5, 5, 5, 0],
  [150, 0, 100, 100],
  [-20, 0, 100, 0],
  [10, 0, 10, 100],
  [NaN, 0, 100, 0],
  [50, 0, 100, 50],
])('fillPercent(%s, %s, %s) is %s and never NaN', (value, min, max, expected) => {
  expect(fillPercent(value, min, max)).toBe(expected)
})

test('a degenerate range renders a finite fill', () => {
  render(<GlassSlider aria-label="Volume" min={5} max={5} value={5} onChange={() => {}} />)
  expect(fill()).toBe('0%')
})

test('disabled blocks the input and is marked', () => {
  render(<GlassSlider aria-label="Volume" disabled />)
  expect(input()).toBeDisabled()
  expect(input().closest('[data-slot=glass-slider]')).toHaveAttribute('data-disabled')
})

test.each(['pointerUp', 'pointerCancel', 'blur'] as const)('pressing sets data-pressed until %s', (event) => {
  render(<GlassSlider aria-label="Volume" />)
  const root = input().closest('[data-slot=glass-slider]')!
  fireEvent.pointerDown(input())
  expect(root).toHaveAttribute('data-pressed', 'true')
  fireEvent[event](input())
  expect(root).toHaveAttribute('data-pressed', 'false')
})

test('idle: no animation frames and no window listeners', () => {
  const frames = vi.spyOn(window, 'requestAnimationFrame')
  const listeners = vi.spyOn(window, 'addEventListener')
  render(<GlassSlider aria-label="Volume" />)
  expect(frames).not.toHaveBeenCalled()
  expect(listeners).not.toHaveBeenCalled()
})

test('reduced motion turns the press animation off', () => {
  mockMedia({ [REDUCE]: true })
  render(<GlassSlider aria-label="Volume" />)
  expect(input().closest('[data-slot=glass-slider]')).toHaveAttribute('data-motion', 'off')
})

test('hydrates without a mismatch', async () => {
  expect(await hydrationErrors(<GlassSlider aria-label="Volume" defaultValue={30} />)).toEqual([])
})
