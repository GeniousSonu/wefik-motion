import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import type { Control } from '@/catalog/types'
import { ControlField } from '@/components/docs/ControlField'

const control: Extract<Control, { type: 'select' }> = { type: 'select', prop: 'variant', label: 'Variant', options: ['accent', 'dark', 'ghost'], default: 'accent' }
const onChange = vi.fn()
function Field() {
  const [value, setValue] = useState<unknown>('accent')
  return <ControlField control={control} value={value} onChange={(next) => (setValue(next), onChange(next))} />
}
const row = () => screen.getByRole('button', { name: /^variant/i })
beforeEach(() => onChange.mockReset())

test('the row shows the label and the chosen value, and there is no browser select', () => {
  render(<Field />)
  expect(row()).toHaveTextContent('Variant')
  expect(row()).toHaveTextContent('accent')
  expect(document.querySelector('select')).toBeNull()
  expect(row()).toHaveAttribute('aria-haspopup', 'listbox')
  expect(row()).toHaveAttribute('aria-expanded', 'false')
  expect(screen.queryByRole('listbox')).toBeNull()
})

test('opening lists every option with the current one marked, and clicking one picks it and closes', async () => {
  render(<Field />)
  await userEvent.click(row())
  const list = screen.getByRole('listbox', { name: 'Variant' })
  expect(within(list).getAllByRole('option').map((option) => option.textContent)).toEqual(['accent', 'dark', 'ghost'])
  expect(within(list).getByRole('option', { name: 'accent' })).toHaveAttribute('aria-selected', 'true')
  await userEvent.click(within(list).getByRole('option', { name: 'dark' }))
  expect(onChange).toHaveBeenCalledWith('dark')
  expect(screen.queryByRole('listbox')).toBeNull()
  expect(row()).toHaveTextContent('dark')
  expect(row()).toHaveFocus()
})

test('arrow keys move through the options, Enter picks and Escape closes', async () => {
  render(<Field />)
  await userEvent.click(row())
  await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}')
  expect(onChange).toHaveBeenLastCalledWith('ghost')
  await userEvent.click(row())
  await userEvent.keyboard('{Home}{Escape}')
  expect(screen.queryByRole('listbox')).toBeNull()
  expect(onChange).toHaveBeenCalledTimes(1)
  expect(row()).toHaveFocus()
})

test('the keyboard opens it too, starting on the current value', async () => {
  render(<Field />)
  row().focus()
  await userEvent.keyboard('{ArrowDown}')
  expect(screen.getByRole('listbox')).toBeInTheDocument()
  expect(screen.getByRole('listbox')).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'accent' }).id)
})

test('a click elsewhere closes it', async () => {
  render(
    <>
      <Field />
      <p>elsewhere</p>
    </>,
  )
  await userEvent.click(row())
  await userEvent.click(screen.getByText('elsewhere'))
  expect(screen.queryByRole('listbox')).toBeNull()
})
