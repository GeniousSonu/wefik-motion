import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { GlassSegmented } from '@/components/ui/glass-segmented'
import { hydrationErrors } from '../helpers/hydrate'
import { mockMedia } from '../helpers/match-media'

const REDUCE = '(prefers-reduced-motion: reduce)'
const options = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
]
const pill = () => screen.getByRole('radiogroup').querySelector<HTMLElement>('[data-slot=pill]')!

class ResizeStub {
  static all: ResizeStub[] = []
  disconnect = vi.fn()
  observe = vi.fn()
  constructor(public callback: () => void) {
    ResizeStub.all.push(this)
  }
}

/** Gives every option the same width, laid out left to right, so the pill has somewhere to go. */
function layout(width: number) {
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (this: HTMLElement) {
    return this.tagName === 'LABEL' ? width : 0
  })
  vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function (this: HTMLElement) {
    const labels = [...this.parentElement!.children].filter((child) => child.tagName === 'LABEL')
    return this.tagName === 'LABEL' ? labels.indexOf(this) * width : 0
  })
}

beforeEach(() => {
  ResizeStub.all = []
  vi.stubGlobal('ResizeObserver', ResizeStub)
  mockMedia({ [REDUCE]: false })
})

test('is a radio group named by its label, one radio per option', () => {
  render(<GlassSegmented label="Range" options={options} />)
  expect(screen.getByRole('radiogroup', { name: 'Range' })).toBeInTheDocument()
  expect(screen.getAllByRole('radio').map((radio) => radio.getAttribute('value'))).toEqual(['day', 'week', 'month'])
})

test('defaults to the first option, or to defaultValue', () => {
  const { unmount } = render(<GlassSegmented label="Range" options={options} />)
  expect(screen.getByRole('radio', { name: 'Day' })).toBeChecked()
  unmount()
  render(<GlassSegmented label="Range" options={options} defaultValue="month" />)
  expect(screen.getByRole('radio', { name: 'Month' })).toBeChecked()
})

test('clicking selects and reports the value', async () => {
  const onValueChange = vi.fn()
  render(<GlassSegmented label="Range" options={options} onValueChange={onValueChange} />)
  await userEvent.click(screen.getByText('Week'))
  expect(screen.getByRole('radio', { name: 'Week' })).toBeChecked()
  expect(onValueChange).toHaveBeenCalledWith('week')
})

test('arrow keys move the selection', async () => {
  render(<GlassSegmented label="Range" options={options} />)
  await userEvent.tab()
  await userEvent.keyboard('{ArrowRight}')
  expect(screen.getByRole('radio', { name: 'Week' })).toBeChecked()
})

test('controlled: follows the value prop', async () => {
  function Controlled() {
    const [value, setValue] = useState('day')
    return (
      <>
        <GlassSegmented label="Range" options={options} value={value} onValueChange={() => {}} />
        <button onClick={() => setValue('month')}>go</button>
      </>
    )
  }
  render(<Controlled />)
  await userEvent.click(screen.getByText('go'))
  expect(screen.getByRole('radio', { name: 'Month' })).toBeChecked()
})

test('the pill sits under the selected option', async () => {
  layout(80)
  render(<GlassSegmented label="Range" options={options} />)
  expect(pill().style.width).toBe('80px')
  expect(pill().style.transform).toBe('translateX(0px)')
  await userEvent.click(screen.getByText('Week'))
  expect(pill().style.transform).toBe('translateX(80px)')
})

test('a group that has no size yet shows no pill and no NaN', () => {
  render(<GlassSegmented label="Range" options={options} />)
  expect(pill().style.cssText).not.toContain('NaN')
  expect(pill().style.visibility).toBe('hidden')
})

test('observes the group and disconnects on unmount', () => {
  const { unmount } = render(<GlassSegmented label="Range" options={options} />)
  expect(ResizeStub.all.length).toBeGreaterThan(0)
  unmount()
  expect(ResizeStub.all.every((observer) => observer.disconnect.mock.calls.length > 0)).toBe(true)
})

test('reduced motion turns the animation off; no frames are scheduled', () => {
  mockMedia({ [REDUCE]: true })
  const frames = vi.spyOn(window, 'requestAnimationFrame')
  render(<GlassSegmented label="Range" options={options} />)
  expect(screen.getByRole('radiogroup').closest('[data-slot=glass-segmented]')).toHaveAttribute('data-motion', 'off')
  expect(frames).not.toHaveBeenCalled()
})

test('hydrates without a mismatch', async () => {
  expect(await hydrationErrors(<GlassSegmented label="Range" options={options} defaultValue="week" />)).toEqual([])
})
