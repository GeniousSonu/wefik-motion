import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { ColorPicker } from '@/components/docs/ColorPicker'
import { hexToHsv, hsvToHex, parseHex } from '@/lib/color'

const onChange = vi.fn()
function Picker({ start = '#ff0000' }: { start?: string }) {
  const [value, setValue] = useState(start)
  return <ColorPicker label="Tint" value={value} onChange={(next) => (setValue(next), onChange(next))} />
}
const open = async () => {
  await userEvent.click(screen.getByRole('button', { name: /^tint\s*#/i }))
  return within(screen.getByRole('group', { name: 'Tint picker' }))
}
beforeEach(() => onChange.mockReset())

test.each(['#000000', '#ffffff', '#a3e635', '#cbd5e1', '#3f5c10'])('%s survives a round trip through HSV', (hex) => {
  expect(hsvToHex(hexToHsv(hex))).toBe(hex)
})

test('typed hex codes are read with or without the hash, short or long', () => {
  expect(parseHex('A3E635')).toBe('#a3e635')
  expect(parseHex('#f00')).toBe('#ff0000')
  expect(parseHex('#12')).toBeNull()
  expect(parseHex('red')).toBeNull()
})

test('the row shows the color and opens our own picker, not the browser one', async () => {
  render(<Picker />)
  expect(screen.queryByRole('group', { name: 'Tint picker' })).toBeNull()
  expect(document.querySelector('input[type="color"]')).toBeNull()
  const row = screen.getByRole('button', { name: /^tint\s*#/i })
  expect(row).toHaveTextContent('#ff0000')
  await open()
  expect(row).toHaveAttribute('aria-expanded', 'true')
})

test('arrow keys move saturation and brightness', async () => {
  render(<Picker />)
  const area = (await open()).getByRole('slider', { name: 'Saturation and brightness' })
  fireEvent.keyDown(area, { key: 'ArrowDown' })
  expect(onChange).toHaveBeenLastCalledWith('#f20000')
  fireEvent.keyDown(area, { key: 'ArrowLeft' })
  expect(onChange).toHaveBeenLastCalledWith('#f20c0c')
})

test('pressing in the area picks that point', async () => {
  render(<Picker />)
  const area = (await open()).getByRole('slider', { name: 'Saturation and brightness' })
  area.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 100 }) as DOMRect
  fireEvent.pointerDown(area, { clientX: 0, clientY: 0, buttons: 1 })
  expect(onChange).toHaveBeenLastCalledWith('#ffffff')
  fireEvent.pointerMove(area, { clientX: 500, clientY: 500, buttons: 1 })
  expect(onChange).toHaveBeenLastCalledWith('#000000')
})

test('the hue slider keeps its place even when the color is grey', async () => {
  render(<Picker start="#808080" />)
  const hue = (await open()).getByRole('slider', { name: 'Hue' })
  fireEvent.change(hue, { target: { value: '200' } })
  expect(hue).toHaveValue('200')
})

test('a hex code or a swatch sets the color; half-typed codes do nothing', async () => {
  render(<Picker />)
  const picker = await open()
  const hex = picker.getByRole('textbox', { name: 'Hex color' })
  await userEvent.clear(hex)
  await userEvent.type(hex, '#12')
  expect(onChange).not.toHaveBeenCalled()
  await userEvent.type(hex, '3456')
  expect(onChange).toHaveBeenLastCalledWith('#123456')
  await userEvent.click(picker.getByRole('button', { name: '#a3e635' }))
  expect(onChange).toHaveBeenLastCalledWith('#a3e635')
  expect(hex).toHaveValue('#a3e635')
})
