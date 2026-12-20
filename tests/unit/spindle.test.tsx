import { fireEvent, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { Spindle, strand } from '@/components/spindle'
import { mockMedia } from '../helpers/match-media'

test('every strand is one unbroken line, in through the loom and out the other side', () => {
  for (const index of [0, 11, 137, 339]) {
    for (const time of [0, 4.2]) {
      let last = strand(index, -7, time)
      for (let x = -6.95; x <= 10; x += 0.05) {
        const next = strand(index, x, time)
        expect(Math.hypot(next[0] - last[0], next[1] - last[1], next[2] - last[2])).toBeLessThan(0.45)
        last = next
      }
    }
  }
})

test('it opens with the headline and the two links, and nothing under the loom', () => {
  mockMedia({})
  render(<Spindle />)
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Many threads in. One signal out.')
  expect(screen.getByRole('link', { name: 'Start weaving' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'See how it works' })).toBeInTheDocument()
  expect(screen.queryByRole('list')).toBeNull()
})

test('every word and link can be your own', () => {
  mockMedia({})
  render(
    <Spindle
      brand="Acme"
      lines={['All your feeds.', 'One place.']}
      text="Read it once."
      links={[{ label: 'Pricing', href: '/pricing' }]}
      primary={{ label: 'Join', href: '/join' }}
      secondary={null}
    />,
  )
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('All your feeds. One place.')
  expect(screen.getByRole('link', { name: 'Pricing' })).toHaveAttribute('href', '/pricing')
  expect(screen.getByRole('link', { name: 'Join' })).toHaveAttribute('href', '/join')
  expect(screen.queryByRole('link', { name: 'See how it works' })).toBeNull()
})

test('the motion can be paused and played again', () => {
  mockMedia({})
  render(<Spindle />)
  fireEvent.click(screen.getByRole('button', { name: 'Pause' }))
  fireEvent.click(screen.getByRole('button', { name: 'Play' }))
  expect(screen.getByRole('button', { name: 'Pause' })).toHaveAttribute('aria-pressed', 'false')
})

test('with reduced motion nothing loops and there is nothing to pause', () => {
  mockMedia({ '(prefers-reduced-motion: reduce)': true })
  const frames = vi.spyOn(window, 'requestAnimationFrame')
  render(<Spindle />)
  expect(frames).not.toHaveBeenCalled()
  expect(screen.queryByRole('button', { name: 'Pause' })).toBeNull()
})

test('the words are in the server HTML', () => {
  const html = renderToString(<Spindle />)
  expect(html).toContain('One signal out.')
  expect(html).toContain('Start weaving')
})
