import { fireEvent, render, screen } from '@testing-library/react'
import type { Control } from '@/catalog/types'
import { ControlField } from '@/components/docs/ControlField'

const range: Control = { type: 'range', prop: 'strength', label: 'Strength', min: 0, max: 2, step: 0.05, default: 0.5 }
const row = (name: string) => screen.getByText(new RegExp(`^${name}$`, 'i')).closest('[data-control]') as HTMLElement

test('a slider is a row filled up to its value, shown with the decimals of its step', () => {
  render(<ControlField control={range} value={0.5} onChange={() => {}} />)
  expect(row('strength').querySelector<HTMLElement>('[data-fill]')!.style.width).toBe('25%')
  expect(row('strength')).toHaveTextContent('0.50')
})

test('the slider still reports numbers', () => {
  const onChange = vi.fn()
  render(<ControlField control={range} value={0.5} onChange={onChange} />)
  fireEvent.change(screen.getByRole('slider', { name: /strength/i }), { target: { value: '1.5' } })
  expect(onChange).toHaveBeenCalledWith(1.5)
})

test.each<[Control, unknown]>([
  [{ type: 'text', prop: 'a', label: 'Words', default: '' }, 'hi'],
  [{ type: 'color', prop: 'b', label: 'Tint', default: '#ffffff' }, '#ffffff'],
  [{ type: 'boolean', prop: 'c', label: 'Glare', default: true }, true],
  [{ type: 'select', prop: 'd', label: 'Variant', options: ['x', 'y'], default: 'x' }, 'x'],
])('a $type control is a row too', (control, value) => {
  render(<ControlField control={control} value={value} onChange={() => {}} />)
  expect(row(control.label)).toHaveClass('h-11', 'rounded-lg')
})
