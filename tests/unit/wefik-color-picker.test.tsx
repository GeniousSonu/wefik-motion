import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ColorPicker } from '@/components/ui/color-picker'
import { gridColors } from '@/lib/wefik/color'

const onChange = vi.fn()
const panel = () => within(screen.getByRole('tabpanel'))
const tab = (name: string) => screen.getByRole('tab', { name })
const last = () => onChange.mock.calls.at(-1)?.[0]
beforeEach(() => {
  onChange.mockReset()
  delete (window as unknown as { EyeDropper?: unknown }).EyeDropper
})

test('it is named by its title, with three views and the grid first', () => {
  render(<ColorPicker onChange={onChange} />)
  expect(screen.getByRole('group', { name: 'Colors' })).toBeInTheDocument()
  expect(screen.getAllByRole('tab').map((node) => node.textContent)).toEqual(['Grid', 'Spectrum', 'Slider'])
  expect(tab('Grid')).toHaveAttribute('aria-selected', 'true')
  expect(panel().getByRole('group', { name: 'Color grid' })).toBeInTheDocument()
})

test('the title and the first view can be chosen', () => {
  render(<ColorPicker title="Fill" mode="spectrum" />)
  expect(screen.getByRole('group', { name: 'Fill' })).toBeInTheDocument()
  expect(tab('Spectrum')).toHaveAttribute('aria-selected', 'true')
})

test('arrow keys move between the views', async () => {
  render(<ColorPicker />)
  tab('Grid').focus()
  await userEvent.keyboard('{ArrowRight}')
  expect(tab('Spectrum')).toHaveAttribute('aria-selected', 'true')
  expect(tab('Spectrum')).toHaveFocus()
  await userEvent.keyboard('{ArrowRight}{ArrowRight}')
  expect(tab('Grid')).toHaveAttribute('aria-selected', 'true')
  await userEvent.keyboard('{ArrowLeft}')
  expect(tab('Slider')).toHaveAttribute('aria-selected', 'true')
})

describe('grid', () => {
  const cells = () => panel().getAllByRole('button')

  test('120 swatches, one of them in the tab order, and a click picks it', async () => {
    render(<ColorPicker onChange={onChange} />)
    expect(cells()).toHaveLength(120)
    expect(cells().filter((cell) => cell.tabIndex === 0)).toHaveLength(1)
    const picked = gridColors()[4][6]
    await userEvent.click(panel().getByRole('button', { name: picked }))
    expect(last()).toBe(picked)
    expect(panel().getByRole('button', { name: picked })).toHaveAttribute('aria-pressed', 'true')
  })

  test('the swatch that matches the color is marked', () => {
    render(<ColorPicker defaultValue="#ffffff" />)
    expect(cells()[0]).toHaveAttribute('aria-pressed', 'true')
    expect(cells().filter((cell) => cell.getAttribute('aria-pressed') === 'true')).toHaveLength(1)
  })

  test('arrow keys move focus across and down', async () => {
    render(<ColorPicker defaultValue="#ffffff" />)
    cells()[0].focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(cells()[1]).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    expect(cells()[13]).toHaveFocus()
    await userEvent.keyboard('{ArrowLeft}{ArrowUp}')
    expect(cells()[0]).toHaveFocus()
    await userEvent.keyboard('{End}')
    expect(cells()[11]).toHaveFocus()
  })
})

describe('spectrum', () => {
  const area = () => panel().getByRole('slider', { name: 'Color spectrum' })
  const open = async (props = {}) => {
    render(<ColorPicker onChange={onChange} defaultValue="#ff0000" {...props} />)
    await userEvent.click(tab('Spectrum'))
    area().getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 100 }) as DOMRect
  }

  test('pressing a point picks that color', async () => {
    await open()
    fireEvent.pointerDown(area(), { clientX: 0, clientY: 0, buttons: 1 })
    expect(last()).toBe('#ffffff')
    fireEvent.pointerMove(area(), { clientX: 50, clientY: 0, buttons: 1 })
    expect(last()).toBe('#ff0000')
    fireEvent.pointerMove(area(), { clientX: 50, clientY: 50, buttons: 1 })
    expect(last()).toBe('#00ffff')
    fireEvent.pointerMove(area(), { clientX: 900, clientY: 50, buttons: 1 })
    expect(last()).toBe('#000000')
  })

  test('moving without pressing changes nothing', async () => {
    await open()
    fireEvent.pointerMove(area(), { clientX: 10, clientY: 10, buttons: 0 })
    expect(onChange).not.toHaveBeenCalled()
  })

  test('arrow keys nudge the lightness and the hue', async () => {
    await open()
    fireEvent.keyDown(area(), { key: 'ArrowRight' })
    expect(last()).toBe('#f50000')
    fireEvent.keyDown(area(), { key: 'ArrowLeft' })
    fireEvent.keyDown(area(), { key: 'ArrowLeft' })
    expect(last()).toBe('#ff0a0a')
  })

  test('it reports where it is for assistive technology', async () => {
    await open()
    expect(area()).toHaveAttribute('aria-valuetext', 'Hue 0°, lightness 50%')
  })
})

describe('slider view', () => {
  const open = async (props = {}) => {
    render(<ColorPicker onChange={onChange} defaultValue="#000000" mode="slider" {...props} />)
  }

  test('red, green and blue each have a slider and a number', async () => {
    await open({ defaultValue: '#102030' })
    for (const [name, value] of [['Red', 16], ['Green', 32], ['Blue', 48]] as const) {
      expect(panel().getByRole('slider', { name })).toHaveAttribute('aria-valuenow', String(value))
      expect(panel().getByRole('textbox', { name: `${name} value` })).toHaveValue(String(value))
    }
    expect(panel().getByRole('textbox', { name: 'Hex color' })).toHaveValue('102030')
  })

  test('typing a number sets the channel, and stays inside 0 to 255', async () => {
    await open()
    const red = panel().getByRole('textbox', { name: 'Red value' })
    await userEvent.clear(red)
    await userEvent.type(red, '255{Enter}')
    expect(last()).toBe('#ff0000')
    await userEvent.clear(red)
    await userEvent.type(red, '999{Enter}')
    expect(last()).toBe('#ff0000')
    expect(red).toHaveValue('255')
  })

  test('keys move a slider by one, by ten with Shift, and to the ends', async () => {
    await open()
    const green = panel().getByRole('slider', { name: 'Green' })
    fireEvent.keyDown(green, { key: 'ArrowRight' })
    expect(last()).toBe('#000100')
    fireEvent.keyDown(green, { key: 'ArrowRight', shiftKey: true })
    expect(last()).toBe('#000b00')
    fireEvent.keyDown(green, { key: 'End' })
    expect(last()).toBe('#00ff00')
    fireEvent.keyDown(green, { key: 'Home' })
    expect(last()).toBe('#000000')
  })

  test('dragging along a track sets that value', async () => {
    await open()
    const blue = panel().getByRole('slider', { name: 'Blue' })
    const track = blue.parentElement!
    track.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 20 }) as DOMRect
    fireEvent.pointerDown(track, { clientX: 100, clientY: 5, buttons: 1 })
    expect(last()).toBe('#000080')
  })

  test('a hex code is taken with or without the hash, and a bad one is put back', async () => {
    await open()
    const hex = panel().getByRole('textbox', { name: 'Hex color' })
    await userEvent.clear(hex)
    await userEvent.type(hex, 'ff8800{Enter}')
    expect(last()).toBe('#ff8800')
    await userEvent.clear(hex)
    await userEvent.type(hex, 'zz')
    await userEvent.tab()
    expect(hex).toHaveValue('ff8800')
  })
})

describe('opacity', () => {
  test('a percentage makes the value see-through', async () => {
    render(<ColorPicker onChange={onChange} defaultValue="#000000" />)
    const percent = screen.getByRole('textbox', { name: 'Opacity percent' })
    expect(percent).toHaveValue('100')
    await userEvent.clear(percent)
    await userEvent.type(percent, '50{Enter}')
    expect(last()).toBe('#00000080')
    expect(screen.getByRole('slider', { name: 'Opacity' })).toHaveAttribute('aria-valuenow', '50')
  })

  test('the slider moves by keys and the color keeps its see-through value', () => {
    render(<ColorPicker onChange={onChange} defaultValue="#ff000080" />)
    const slider = screen.getByRole('slider', { name: 'Opacity' })
    expect(slider).toHaveAttribute('aria-valuenow', '50')
    fireEvent.keyDown(slider, { key: 'End' })
    expect(last()).toBe('#ff0000')
    fireEvent.keyDown(slider, { key: 'Home' })
    expect(last()).toBe('#ff000000')
  })

  test('it can be left out', () => {
    render(<ColorPicker alpha={false} defaultValue="#ff000080" />)
    expect(screen.queryByRole('slider', { name: 'Opacity' })).toBeNull()
    expect(screen.queryByRole('textbox', { name: 'Opacity percent' })).toBeNull()
  })
})

describe('saved colors', () => {
  const saved = () => within(screen.getByRole('group', { name: 'Saved colors' }))

  test('they are listed, picked with a click, and the current one is marked', async () => {
    render(<ColorPicker onChange={onChange} defaultValue="#111111" swatches={['#111111', '#ff0000']} />)
    expect(saved().getByRole('button', { name: '#111111' })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(saved().getByRole('button', { name: '#ff0000' }))
    expect(last()).toBe('#ff0000')
    expect(saved().getByRole('button', { name: '#ff0000' })).toHaveAttribute('aria-pressed', 'true')
  })

  test('Save adds the current color once', async () => {
    render(<ColorPicker onChange={onChange} defaultValue="#abcdef" swatches={['#111111']} />)
    await userEvent.click(saved().getByRole('button', { name: 'Save current color' }))
    expect(saved().getByRole('button', { name: '#abcdef' })).toBeInTheDocument()
    await userEvent.click(saved().getByRole('button', { name: 'Save current color' }))
    expect(saved().getAllByRole('button', { name: '#abcdef' })).toHaveLength(1)
  })

  test('the current color shows in a preview', () => {
    render(<ColorPicker defaultValue="#abcdef" />)
    expect(screen.getByRole('img', { name: 'Current color #abcdef' })).toBeInTheDocument()
  })
})

test('with a value of its own it only reports, and follows what it is given', async () => {
  const { rerender } = render(<ColorPicker value="#ff0000" onChange={onChange} />)
  await userEvent.click(panel().getByRole('button', { name: gridColors()[5][2] }))
  expect(last()).toBe(gridColors()[5][2])
  await userEvent.click(tab('Slider'))
  expect(panel().getByRole('textbox', { name: 'Red value' })).toHaveValue('255')
  expect(panel().getByRole('textbox', { name: 'Green value' })).toHaveValue('0')
  rerender(<ColorPicker value="#00ff00" onChange={onChange} />)
  expect(panel().getByRole('textbox', { name: 'Green value' })).toHaveValue('255')
})

describe('eyedropper', () => {
  test('it is not offered where the browser has none', () => {
    render(<ColorPicker />)
    expect(screen.queryByRole('button', { name: 'Pick a color from the screen' })).toBeNull()
  })

  test('where it exists, the picked color replaces the color and keeps the opacity', async () => {
    ;(window as unknown as { EyeDropper: unknown }).EyeDropper = class {
      open = async () => ({ sRGBHex: '#123456' })
    }
    render(<ColorPicker onChange={onChange} defaultValue="#00000080" />)
    await userEvent.click(await screen.findByRole('button', { name: 'Pick a color from the screen' }))
    await waitFor(() => expect(last()).toBe('#12345680'))
  })

  test('cancelling it changes nothing', async () => {
    ;(window as unknown as { EyeDropper: unknown }).EyeDropper = class {
      open = async () => Promise.reject(new DOMException('cancelled', 'AbortError'))
    }
    render(<ColorPicker onChange={onChange} />)
    await userEvent.click(await screen.findByRole('button', { name: 'Pick a color from the screen' }))
    expect(onChange).not.toHaveBeenCalled()
  })
})

test('a close button shows only when something can close it', async () => {
  const onClose = vi.fn()
  const { rerender } = render(<ColorPicker />)
  expect(screen.queryByRole('button', { name: 'Close' })).toBeNull()
  rerender(<ColorPicker onClose={onClose} />)
  await userEvent.click(screen.getByRole('button', { name: 'Close' }))
  expect(onClose).toHaveBeenCalledTimes(1)
})

test('extra props and a class reach the outer element', () => {
  render(<ColorPicker data-testid="picker" className="w-96" />)
  expect(screen.getByTestId('picker')).toHaveClass('w-96')
})

describe('panel colours', () => {
  const root = () => screen.getByRole('group', { name: 'Colors' })
  const variable = (name: string) => root().style.getPropertyValue(name)

  test('follows the page theme unless told otherwise', () => {
    render(<ColorPicker />)
    expect(root()).toHaveAttribute('data-theme', 'auto')
    expect(variable('--cp-bg')).toBe('')
  })

  test.each([
    ['light', '#ffffff'],
    ['dark', '#262626'],
  ] as const)('theme %s fixes the panel colours whatever the page theme is', (theme, bg) => {
    render(<ColorPicker theme={theme} />)
    expect(root()).toHaveAttribute('data-theme', theme)
    expect(variable('--cp-bg')).toBe(bg)
  })

  test('a surface colour paints the panel and picks readable text', () => {
    const { rerender } = render(<ColorPicker surface="#112233" />)
    expect(root()).toHaveAttribute('data-theme', 'dark')
    expect(variable('--cp-bg')).toBe('#112233')
    expect(variable('--cp-fg')).toBe('#f5f5f5')
    rerender(<ColorPicker surface="#ffeecc" />)
    expect(root()).toHaveAttribute('data-theme', 'light')
    expect(variable('--cp-fg')).toBe('#171717')
  })

  test('a surface wins over a theme, and one that is not a colour is ignored', () => {
    const { rerender } = render(<ColorPicker theme="light" surface="#112233" />)
    expect(variable('--cp-bg')).toBe('#112233')
    rerender(<ColorPicker theme="dark" surface="nope" />)
    expect(variable('--cp-bg')).toBe('#262626')
  })
})
