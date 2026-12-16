import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { GlassSwitch } from '@/components/ui/glass-switch'
import { hydrationErrors } from '../helpers/hydrate'
import { mockMedia } from '../helpers/match-media'

const REDUCE = '(prefers-reduced-motion: reduce)'
const control = () => screen.getByRole('switch')
const root = () => control().closest('[data-slot=glass-switch]')!

beforeEach(() => mockMedia({ [REDUCE]: false }))

test('is a named switch that reflects its state', () => {
  const { rerender } = render(<GlassSwitch aria-label="Wi-Fi" defaultChecked />)
  expect(screen.getByRole('switch', { name: 'Wi-Fi' })).toBeChecked()
  rerender(<GlassSwitch aria-label="Wi-Fi" defaultChecked={false} />)
})

test('click and Space both toggle and call onChange', async () => {
  const onChange = vi.fn()
  render(<GlassSwitch aria-label="Wi-Fi" onChange={onChange} />)
  await userEvent.click(control())
  expect(control()).toBeChecked()
  await userEvent.keyboard(' ')
  expect(control()).not.toBeChecked()
  expect(onChange).toHaveBeenCalledTimes(2)
})

test('controlled: follows the checked prop', () => {
  function Controlled() {
    const [on, setOn] = useState(false)
    return (
      <>
        <GlassSwitch aria-label="Wi-Fi" checked={on} onChange={() => {}} />
        <button onClick={() => setOn(true)}>on</button>
      </>
    )
  }
  render(<Controlled />)
  expect(control()).not.toBeChecked()
  fireEvent.click(screen.getByText('on'))
  expect(control()).toBeChecked()
})

test('disabled cannot be toggled', async () => {
  render(<GlassSwitch aria-label="Wi-Fi" disabled />)
  await userEvent.click(control())
  expect(control()).not.toBeChecked()
  expect(root()).toHaveAttribute('data-disabled')
})

test.each(['pointerUp', 'pointerCancel', 'blur'] as const)('pressing sets data-pressed until %s', (event) => {
  render(<GlassSwitch aria-label="Wi-Fi" />)
  fireEvent.pointerDown(control())
  expect(root()).toHaveAttribute('data-pressed', 'true')
  fireEvent[event](control())
  expect(root()).toHaveAttribute('data-pressed', 'false')
})

test('idle: no animation frames and no window listeners', () => {
  const frames = vi.spyOn(window, 'requestAnimationFrame')
  const listeners = vi.spyOn(window, 'addEventListener')
  render(<GlassSwitch aria-label="Wi-Fi" />)
  expect(frames).not.toHaveBeenCalled()
  expect(listeners).not.toHaveBeenCalled()
})

test('reduced motion turns the animation off', () => {
  mockMedia({ [REDUCE]: true })
  render(<GlassSwitch aria-label="Wi-Fi" />)
  expect(root()).toHaveAttribute('data-motion', 'off')
})

test('hydrates without a mismatch', async () => {
  expect(await hydrationErrors(<GlassSwitch aria-label="Wi-Fi" defaultChecked />)).toEqual([])
})
