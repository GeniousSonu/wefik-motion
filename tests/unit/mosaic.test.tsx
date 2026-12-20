import { fireEvent, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { Mosaic, outline } from '@/components/mosaic'
import { mockMedia } from '../helpers/match-media'

const images = ['/a.webp', '/b.webp']
const square = (from: number, to: number) => (x: number, y: number) => x >= from && x < to && y >= from && y < to

test('a solid shape gives one closed outline around it', () => {
  const [loop, ...rest] = outline(square(5, 25), 30, 30)
  expect(rest).toHaveLength(0)
  for (const [x, y] of loop.points) {
    expect(x).toBeGreaterThan(3)
    expect(y).toBeLessThan(26)
  }
  // Roughly the way round a 20 by 20 square.
  expect(loop.length).toBeGreaterThan(70)
  expect(loop.length).toBeLessThan(82)
})

test('a ring gives an outline outside and another inside', () => {
  const ring = (x: number, y: number) => square(2, 38)(x, y) && !square(12, 28)(x, y)
  expect(outline(ring, 40, 40)).toHaveLength(2)
})

test('it opens with the headline, the button and the images it was given', () => {
  mockMedia({})
  render(<Mosaic images={images} />)
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('99 parts. One library.')
  expect(screen.getByRole('button', { name: 'Step inside' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Replay' })).toBeNull()
})

test('stepping inside shows the closing line, and replay goes back', () => {
  mockMedia({ '(prefers-reduced-motion: reduce)': true })
  render(<Mosaic images={images} closing="Made by hand." />)
  expect(screen.queryByText('Made by hand.')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Step inside' }))
  expect(screen.getByText('Made by hand.')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Step inside' })).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Replay' }))
  expect(screen.getByRole('button', { name: 'Step inside' })).toBeInTheDocument()
})

test('with reduced motion nothing loops', () => {
  mockMedia({ '(prefers-reduced-motion: reduce)': true })
  const frames = vi.spyOn(window, 'requestAnimationFrame')
  render(<Mosaic images={images} />)
  fireEvent.click(screen.getByRole('button', { name: 'Step inside' }))
  expect(frames).not.toHaveBeenCalled()
})

test('the words are in the server HTML', () => {
  const html = renderToString(<Mosaic images={images} brand="Acme" />)
  expect(html).toContain('library.')
  expect(html).toContain('Acme')
})
