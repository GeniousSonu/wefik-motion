import { fireEvent, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { TiltCard, tiltFor } from '@/components/ui/tilt-card'
import { mockMedia } from '../helpers/match-media'

const mouse = (fine = true, reduced = false) =>
  mockMedia({ '(hover: hover) and (pointer: fine)': fine, '(prefers-reduced-motion: reduce)': reduced })
const card = () => screen.getByTestId('card')
const moveToCorner = () => {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 100, height: 100 } as DOMRect)
  fireEvent.pointerMove(card(), { clientX: 0, clientY: 0 })
}

test('tiltFor maps the pointer to angles and clamps them', () => {
  expect(tiltFor(50, 50, 100, 100, 10)).toEqual({ rotateX: 0, rotateY: 0 })
  expect(tiltFor(0, 0, 100, 100, 10)).toEqual({ rotateX: 10, rotateY: -10 })
  expect(tiltFor(900, -900, 100, 100, 10)).toEqual({ rotateX: 10, rotateY: 10 })
  expect(tiltFor(5, 5, 0, 0, 10)).toEqual({ rotateX: 0, rotateY: 0 })
})

test('tilts towards the mouse and settles on leave', () => {
  mouse()
  render(<TiltCard data-testid="card">Hi</TiltCard>)
  moveToCorner()
  expect(card().style.transform).toContain('rotateX(10deg) rotateY(-10deg)')
  fireEvent.pointerLeave(card())
  expect(card().style.transform).toBe('')
})

test.each([
  ['touch', false, false],
  ['reduced motion', true, true],
])('%s never tilts and leaves scrolling alone', (_, fine, reduced) => {
  mouse(fine, reduced)
  render(<TiltCard data-testid="card">Hi</TiltCard>)
  moveToCorner()
  expect(card().style.transform).toBe('')
  expect(card().className).not.toContain('touch-none')
})

test('server renders the content', () => {
  expect(renderToString(<TiltCard>Hi</TiltCard>)).toContain('Hi')
})
