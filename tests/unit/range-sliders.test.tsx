import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { navigation } from '@/catalog/navigation'
import { DialSlider, dialFraction } from '@/components/ui/dial-slider'
import { DualRange } from '@/components/ui/dual-range'
import { ElasticSlider } from '@/components/ui/elastic-slider'
import { LevelSlider } from '@/components/ui/level-slider'
import { LiquidSlider } from '@/components/ui/liquid-slider'
import { StepSlider } from '@/components/ui/step-slider'
import { barHeights, WaveformSlider } from '@/components/ui/waveform-slider'
import { clamp, colorVars, formatValue, fromFraction, seededNoise, snapTo, toFraction } from '@/lib/wefik/range'
import { mockMedia } from '../helpers/match-media'

beforeEach(() => mockMedia({ '(prefers-reduced-motion: reduce)': false }))

/** jsdom has no layout, so the track is given a size to drag across. */
function sizeOf(element: Element, box: { left?: number; top?: number; width: number; height: number }) {
  const { left = 0, top = 0, width, height } = box
  element.getBoundingClientRect = () => ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON: () => ({}) })
}

describe('range helpers', () => {
  test('snapTo lands on whole steps, without float noise', () => {
    expect(snapTo(0.34, 0, 1, 0.1)).toBe(0.3)
    expect(snapTo(7, 0, 100, 5)).toBe(5)
    expect(snapTo(999, 0, 100, 5)).toBe(100)
    expect(snapTo(-4, 0, 100, 5)).toBe(0)
  })
  test('bad numbers give the start, never NaN', () => {
    expect(snapTo(Number.NaN, 10, 20, 1)).toBe(10)
    expect(toFraction(5, 10, 10)).toBe(0)
    expect(toFraction(Number.NaN, 0, 10)).toBe(0)
    expect(fromFraction(2, 0, 10, 1)).toBe(10)
    expect(clamp(5, 0, 3)).toBe(3)
  })
  test('the same seed gives the same wave', () => {
    expect(seededNoise(8, 3)).toEqual(seededNoise(8, 3))
    expect(seededNoise(8, 3)).not.toEqual(seededNoise(8, 4))
    expect(barHeights(10).every((h) => h >= 0.2 && h <= 1)).toBe(true)
  })
})

describe('every slider', () => {
  const cases: [string, (props: Record<string, unknown>) => React.ReactElement][] = [
    ['LiquidSlider', (p) => <LiquidSlider aria-label="Volume" {...p} />],
    ['ElasticSlider', (p) => <ElasticSlider aria-label="Volume" {...p} />],
    ['DialSlider', (p) => <DialSlider aria-label="Volume" {...p} />],
    ['WaveformSlider', (p) => <WaveformSlider aria-label="Volume" {...p} />],
    ['LevelSlider', (p) => <LevelSlider aria-label="Volume" {...p} />],
  ]

  test.each(cases)('%s is a named slider that answers the keyboard', (_, make) => {
    const onValueChange = vi.fn()
    render(make({ defaultValue: 50, onValueChange }))
    const slider = screen.getByRole('slider', { name: 'Volume' })
    expect(slider).toHaveAttribute('aria-valuenow', '50')
    expect(slider).toHaveAttribute('aria-valuemin', '0')
    expect(slider).toHaveAttribute('aria-valuemax', '100')
    fireEvent.keyDown(slider, { key: 'ArrowRight' })
    expect(onValueChange).toHaveBeenLastCalledWith(51)
    fireEvent.keyDown(slider, { key: 'ArrowDown' })
    expect(onValueChange).toHaveBeenLastCalledWith(50)
    fireEvent.keyDown(slider, { key: 'End' })
    expect(slider).toHaveAttribute('aria-valuenow', '100')
    fireEvent.keyDown(slider, { key: 'Home' })
    expect(slider).toHaveAttribute('aria-valuenow', '0')
    fireEvent.keyDown(slider, { key: 'PageUp' })
    expect(slider).toHaveAttribute('aria-valuenow', '10')
  })

  test.each(cases)('%s follows a controlled value and ignores keys when disabled', (_, make) => {
    const { rerender } = render(make({ value: 30 }))
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '30')
    rerender(make({ value: 80 }))
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '80')
    rerender(make({ value: 80, disabled: true, onValueChange: () => {} }))
    fireEvent.keyDown(screen.getByRole('slider'), { key: 'Home' })
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '80')
    expect(screen.getByRole('slider')).toHaveAttribute('aria-disabled', 'true')
  })

  test.each(cases)('%s posts with a form when it has a name', (_, make) => {
    const { container } = render(make({ defaultValue: 42, name: 'level' }))
    expect(container.querySelector<HTMLInputElement>('input[type=hidden][name=level]')!.value).toBe('42')
  })

  test('dragging a horizontal slider sets the value from the pointer', () => {
    const onValueChange = vi.fn()
    render(<LiquidSlider aria-label="Volume" defaultValue={0} onValueChange={onValueChange} />)
    const slider = screen.getByRole('slider')
    sizeOf(slider, { width: 200, height: 48 })
    fireEvent.pointerDown(slider, { clientX: 100, clientY: 20, pointerId: 1, button: 0 })
    expect(onValueChange).toHaveBeenLastCalledWith(50)
    fireEvent.pointerMove(slider, { clientX: 150, clientY: 20, pointerId: 1 })
    expect(onValueChange).toHaveBeenLastCalledWith(75)
    fireEvent.pointerUp(slider, { pointerId: 1 })
    fireEvent.pointerMove(slider, { clientX: 10, clientY: 20, pointerId: 1 })
    expect(slider).toHaveAttribute('aria-valuenow', '75')
  })

  test('a vertical slider reads bottom to top and says so', () => {
    render(<LevelSlider aria-label="Level" defaultValue={0} />)
    const slider = screen.getByRole('slider')
    expect(slider).toHaveAttribute('aria-orientation', 'vertical')
    sizeOf(slider, { width: 56, height: 200 })
    fireEvent.pointerDown(slider, { clientX: 20, clientY: 50, pointerId: 1, button: 0 })
    expect(slider).toHaveAttribute('aria-valuenow', '75')
  })

  test('the pointer does nothing while disabled', () => {
    render(<LiquidSlider aria-label="Volume" defaultValue={20} disabled />)
    const slider = screen.getByRole('slider')
    sizeOf(slider, { width: 200, height: 48 })
    fireEvent.pointerDown(slider, { clientX: 190, clientY: 20, pointerId: 1, button: 0 })
    expect(slider).toHaveAttribute('aria-valuenow', '20')
  })
})

describe('Stepped Glass', () => {
  test('counts steps, names them for screen readers, and rolls the name', () => {
    const onValueChange = vi.fn()
    render(<StepSlider aria-label="Quality" steps={['Low', 'Medium', 'High']} defaultValue={0} onValueChange={onValueChange} />)
    const slider = screen.getByRole('slider', { name: 'Quality' })
    expect(slider).toHaveAttribute('aria-valuemax', '2')
    expect(slider).toHaveAttribute('aria-valuetext', 'Low')
    fireEvent.keyDown(slider, { key: 'ArrowRight' })
    expect(slider).toHaveAttribute('aria-valuetext', 'Medium')
    expect(onValueChange).toHaveBeenLastCalledWith(1, 'Medium')
    expect(screen.getAllByText('Medium').length).toBeGreaterThan(0)
  })
  test('a single name falls back to two steps', () => {
    render(<StepSlider aria-label="Quality" steps={['Only']} />)
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuemax', '1')
  })
})

describe('Dial', () => {
  test('the sweep runs 270 degrees from bottom left to bottom right', () => {
    const box = { left: 0, top: 0, width: 100, height: 100 } as DOMRect
    expect(dialFraction({ clientX: 50, clientY: 0 }, box)).toBeCloseTo(0.5)
    expect(dialFraction({ clientX: 100, clientY: 50 }, box)).toBeCloseTo(225 / 270)
    expect(dialFraction({ clientX: 0, clientY: 50 }, box)).toBeCloseTo(45 / 270)
    expect(dialFraction({ clientX: 40, clientY: 100 }, box)).toBe(0)
    expect(dialFraction({ clientX: 60, clientY: 100 }, box)).toBe(1)
  })
  test('shows its value and unit', () => {
    render(<DialSlider aria-label="Gain" defaultValue={35} unit="%" />)
    expect(screen.getByText('35%')).toBeInTheDocument()
  })
})

describe('Waveform', () => {
  test('draws the bars it is asked for and lights the played ones', () => {
    const { container } = render(<WaveformSlider aria-label="Seek" bars={20} defaultValue={50} />)
    const bars = container.querySelectorAll('[aria-hidden=true] > span')
    expect(bars).toHaveLength(20)
    expect([...bars].filter((bar) => bar.className.includes('bg-[var(--a)]'))).toHaveLength(10)
  })
})

describe('Dual Range', () => {
  test('the chrome look has ends inside the pill, and stars in the bar', () => {
    const { container } = render(<DualRange label="Price" unit="px" sparkles={10} />)
    expect(screen.getByText('0px')).toBeInTheDocument()
    expect(screen.getByText('100px')).toBeInTheDocument()
    expect(container.querySelectorAll('[data-spark]')).toHaveLength(10)
    expect(screen.getAllByRole('slider')).toHaveLength(2)
  })

  const thumbs = () => screen.getAllByRole('slider')

  test('has a thumb for each end, named for screen readers', () => {
    render(<DualRange label="Price" defaultValue={[20, 80]} />)
    expect(screen.getByRole('slider', { name: 'Price minimum' })).toHaveAttribute('aria-valuenow', '20')
    expect(screen.getByRole('slider', { name: 'Price maximum' })).toHaveAttribute('aria-valuenow', '80')
  })

  test('the ends never cross, and keep the minimum gap', () => {
    const onValueChange = vi.fn()
    render(<DualRange variant="plain" label="Price" defaultValue={[40, 60]} minGap={10} onValueChange={onValueChange} />)
    fireEvent.keyDown(thumbs()[0], { key: 'End' })
    expect(onValueChange).toHaveBeenLastCalledWith([50, 60])
    fireEvent.keyDown(thumbs()[1], { key: 'Home' })
    expect(onValueChange).toHaveBeenLastCalledWith([50, 60])
    fireEvent.keyDown(thumbs()[1], { key: 'End' })
    expect(onValueChange).toHaveBeenLastCalledWith([50, 100])
  })

  test('the pointer moves the nearer thumb', () => {
    function Controlled() {
      const [value, setValue] = useState<[number, number]>([20, 80])
      return <DualRange variant="plain" label="Price" value={value} onValueChange={setValue} />
    }
    const { container } = render(<Controlled />)
    const track = container.querySelector<HTMLElement>('[data-slot=dual-range] > div')!
    sizeOf(track, { width: 224, height: 24 })
    // 200 usable pixels after the 12px at each end: x=112 is the middle (50), x=62 is a quarter (25).
    fireEvent.pointerDown(track, { clientX: 62, clientY: 12, pointerId: 1, button: 0 })
    expect(thumbs()[0]).toHaveAttribute('aria-valuenow', '25')
    expect(thumbs()[1]).toHaveAttribute('aria-valuenow', '80')
    fireEvent.pointerUp(track, { pointerId: 1 })
    fireEvent.pointerDown(track, { clientX: 192, clientY: 12, pointerId: 1, button: 0 })
    expect(thumbs()[1]).toHaveAttribute('aria-valuenow', '90')
  })

  test('reduces to sensible ends when given bad ones', () => {
    render(<DualRange label="Price" defaultValue={[90, 10]} />)
    const [low, high] = thumbs().map((thumb) => Number(thumb.getAttribute('aria-valuenow')))
    expect(low).toBeLessThanOrEqual(high)
  })
})

describe('the sidebar', () => {
  test('Inputs groups its sliders under Range, with the Color Picker apart', () => {
    const inputs = navigation.find((group) => group.id === 'inputs')!
    const range = inputs.items.filter((item) => item.group === 'Range').map((item) => item.title)
    expect(range).toEqual(expect.arrayContaining(['Stepped Glass', 'Liquid Fill', 'Elastic', 'Dial', 'Dual Range', 'Waveform', 'Vertical Level', 'Glass Slider']))
    expect(inputs.items.find((item) => item.title === 'Color Picker')?.group).toBe('Color')
    // A group sits together: it never starts twice.
    const order = inputs.items.map((item) => item.group)
    expect(order.filter((group, index) => group !== order[index - 1])).toEqual([...new Set(order)])
  })
})

describe('customisation', () => {
  test('formatValue rounds, and wraps the number in a prefix and a unit', () => {
    expect(formatValue(3.14159, { decimals: 2, prefix: '$', unit: ' k' })).toBe('$3.14 k')
    expect(formatValue(5)).toBe('5')
    expect(formatValue(5, { decimals: -3 })).toBe('5')
  })

  test('colorVars only sets the colours that were given', () => {
    expect(colorVars({})).toEqual({})
    expect(colorVars({ accent: '#f00', thumbColor: '#00f' })).toEqual({ '--a': '#f00', '--k': '#00f' })
  })

  test('colours reach the slider as CSS variables', () => {
    const { container } = render(<LiquidSlider aria-label="Volume" accent="#ff0000" trackColor="#00ff00" thumbColor="#0000ff" />)
    const root = container.firstElementChild as HTMLElement
    expect(root.style.getPropertyValue('--a')).toBe('#ff0000')
    expect(root.style.getPropertyValue('--t')).toBe('#00ff00')
    expect(root.style.getPropertyValue('--k')).toBe('#0000ff')
  })

  test('the value can be written out with a prefix, unit and decimals', () => {
    render(<LiquidSlider aria-label="Volume" defaultValue={42} showValue prefix="~" unit=" dB" decimals={1} />)
    expect(screen.getByText('~42.0 dB')).toBeInTheDocument()
    render(<LevelSlider aria-label="Level" defaultValue={7} unit="%" />)
    expect(screen.getByText('7%')).toBeInTheDocument()
  })

  test('Stepped Glass can write every step out, under the track', () => {
    render(<StepSlider aria-label="Quality" steps={['A', 'B', 'C', 'D']} labels="all" labelPosition="bottom" />)
    for (const step of ['A', 'B', 'C', 'D']) expect(screen.getByText(step)).toBeInTheDocument()
  })

  test('Dual Range can keep its bubbles up, show ends and draw ticks', () => {
    const { container } = render(<DualRange variant="plain" label="Price" defaultValue={[10, 90]} bubbles="always" showEnds ticks={5} prefix="$" />)
    expect(screen.getAllByText('$10').length).toBeGreaterThan(0)
    expect(screen.getAllByText('$90').length).toBeGreaterThan(0)
    expect(container.querySelectorAll('[data-slot=dual-range] span[style*="left"]').length).toBeGreaterThanOrEqual(5)
    expect(render(<DualRange variant="plain" label="Price" bubbles="never" />).container.textContent).toBe('')
  })

  test('the dial turns the sweep you ask for and shows its ends', () => {
    expect(dialFraction({ clientX: 100, clientY: 50 }, { left: 0, top: 0, width: 100, height: 100 } as DOMRect, 180)).toBe(1)
    render(<DialSlider aria-label="Gain" defaultValue={10} showRange unit="%" min={5} max={95} />)
    expect(screen.getByText('5%')).toBeInTheDocument()
    expect(screen.getByText('95%')).toBeInTheDocument()
  })

  test('the waveform draws as many bars as it is asked for, with a playhead', () => {
    const { container } = render(<WaveformSlider aria-label="Seek" bars={30} showPlayhead />)
    expect(container.querySelectorAll('[aria-hidden=true] > span')).toHaveLength(30)
    expect(container.querySelector('span.w-0\\.5')).not.toBeNull()
  })
})
