import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { MagneticButton, magneticOffset } from '@/components/ui/magnetic-button'
import { mockMedia } from '../helpers/match-media'

const REDUCE = '(prefers-reduced-motion: reduce)'
const FINE = '(hover: hover) and (pointer: fine)'
const rect = { left: 100, top: 100, width: 100, height: 40 } // centre 150,120

const mouse = () => mockMedia({ [REDUCE]: false, [FINE]: true })
const button = () => screen.getByRole('button', { name: 'Go' })
const mover = () => button()

function placeAt(box: typeof rect) {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(box as DOMRect)
}

describe('magneticOffset', () => {
  test('pulls towards a pointer inside the radius', () => {
    expect(magneticOffset({ x: 170, y: 130 }, rect, 0.5, 120)).toEqual({ x: 10, y: 5 })
  })
  test('does nothing outside the radius', () => {
    expect(magneticOffset({ x: 400, y: 400 }, rect, 0.5, 120)).toEqual({ x: 0, y: 0 })
  })
})

test('click and Enter both activate it, and it does not submit forms by default', async () => {
  mouse()
  const onClick = vi.fn()
  render(<MagneticButton onClick={onClick}>Go</MagneticButton>)
  await userEvent.click(button())
  button().focus()
  await userEvent.keyboard('{Enter}')
  expect(onClick).toHaveBeenCalledTimes(2)
  expect(button()).toHaveAttribute('type', 'button')
})

test('moves towards a nearby mouse pointer', async () => {
  mouse()
  placeAt(rect)
  render(<MagneticButton strength={0.5}>Go</MagneticButton>)
  expect(button()).toHaveAttribute('data-magnetic', 'on')
  fireEvent.pointerMove(window, { clientX: 170, clientY: 130 })
  await waitFor(() => expect(mover().style.transform).toContain('translate'))
})

test('a disabled button neither pulls nor clicks', async () => {
  mouse()
  const onClick = vi.fn()
  render(
    <MagneticButton disabled onClick={onClick}>
      Go
    </MagneticButton>,
  )
  await userEvent.click(button())
  expect(onClick).not.toHaveBeenCalled()
  expect(button()).toHaveAttribute('data-magnetic', 'off')
})

test('switches off, and returns home, when reduced motion turns on', async () => {
  const media = mouse()
  placeAt(rect)
  render(<MagneticButton strength={0.5}>Go</MagneticButton>)
  fireEvent.pointerMove(window, { clientX: 170, clientY: 130 })
  await waitFor(() => expect(mover().style.transform).toContain('translate'))
  act(() => media.set(REDUCE, true))
  expect(button()).toHaveAttribute('data-magnetic', 'off')
  await waitFor(() => expect(mover().style.transform).toMatch(/^(none)?$/))
})

test('stays still on touch devices', () => {
  mockMedia({ [REDUCE]: false, [FINE]: false })
  render(<MagneticButton>Go</MagneticButton>)
  expect(button()).toHaveAttribute('data-magnetic', 'off')
})

test('removes its pointer listener on unmount', () => {
  mouse()
  const add = vi.spyOn(window, 'addEventListener')
  const remove = vi.spyOn(window, 'removeEventListener')
  const { unmount } = render(<MagneticButton>Go</MagneticButton>)
  const handler = add.mock.calls.find(([type]) => type === 'pointermove')?.[1]
  expect(handler).toBeDefined()
  unmount()
  expect(remove).toHaveBeenCalledWith('pointermove', handler)
})

test('server renders a readable button', () => {
  const html = renderToString(<MagneticButton>Go</MagneticButton>)
  expect(html).toContain('>Go</button>')
  expect(html).toContain('data-magnetic="off"')
})

test('is a single element, so layout classes, style and ref reach the button itself', () => {
  mouse()
  const ref = { current: null as HTMLButtonElement | null }
  const { container } = render(
    <MagneticButton ref={ref} className="w-full" style={{ marginTop: 8 }}>
      Go
    </MagneticButton>,
  )
  expect(container.firstElementChild).toBe(button())
  expect(button()).toHaveClass('w-full')
  expect(button()).toHaveStyle({ marginTop: '8px' })
  expect(ref.current).toBe(button())
})
