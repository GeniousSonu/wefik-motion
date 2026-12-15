import { fireEvent, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { CursorSpotlight } from '@/components/ui/cursor-spotlight'
import { mockMedia } from '../helpers/match-media'

const mouse = (fine = true, reduced = false) =>
  mockMedia({ '(hover: hover) and (pointer: fine)': fine, '(prefers-reduced-motion: reduce)': reduced })
const box = () => screen.getByTestId('box')
const overlay = () => box().querySelector('[aria-hidden="true"]') as HTMLElement
const move = () => {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ left: 10, top: 20 } as DOMRect)
  fireEvent.pointerMove(box(), { clientX: 110, clientY: 70 })
}

test('the light follows the pointer, relative to the container', () => {
  mouse()
  render(<CursorSpotlight data-testid="box">Hi</CursorSpotlight>)
  move()
  expect(box().style.getPropertyValue('--spot-x')).toBe('100px')
  expect(box().style.getPropertyValue('--spot-y')).toBe('50px')
})

test.each([
  ['touch', false, false],
  ['reduced motion', true, true],
])('%s keeps a centred, still glow', (_, fine, reduced) => {
  mouse(fine, reduced)
  render(<CursorSpotlight data-testid="box">Hi</CursorSpotlight>)
  move()
  expect(box().style.getPropertyValue('--spot-x')).toBe('')
  expect(overlay().style.backgroundImage).toContain('var(--spot-x, 50%)')
})

test('the overlay is decorative and never blocks clicks', () => {
  mouse()
  render(<CursorSpotlight data-testid="box">Hi</CursorSpotlight>)
  expect(overlay()).toHaveClass('pointer-events-none')
  expect(renderToString(<CursorSpotlight>Hi</CursorSpotlight>)).toContain('Hi')
})
