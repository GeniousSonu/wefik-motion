import { act, fireEvent, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { Showreel } from '@/components/showreel'
import { mockMedia } from '../helpers/match-media'
import { mockObserver } from '../helpers/observer'

const media = ['/a.webp', '/b.webp', '/c.webp']
const showing = (container: HTMLElement) => container.querySelector('[data-on]')!.getAttribute('src')

afterEach(() => vi.useRealTimers())

test('it has the headline, the services and an ending', () => {
  mockMedia({})
  render(<Showreel media={media} />)
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('No more quiet launches. Make some noise')
  expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(['Films', 'Campaigns', 'Identity'])
  expect(screen.getByRole('heading', { level: 2, name: 'Got something worth shouting about?' })).toBeInTheDocument()
  expect(screen.getAllByRole('link', { name: 'Tell us about it' })).toHaveLength(2)
})

test('every word and link can be your own', () => {
  mockMedia({})
  render(<Showreel media={media} brand="Acme" first={['So long', 'slow sites']} second={['Hello', 'Acme']} services={[{ title: 'Speed', text: 'Fast.' }]} ending={{ title: 'Ready?', text: 'Say when.' }} action={null} />)
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('So long slow sites Hello Acme')
  expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(1)
  expect(screen.getByRole('heading', { level: 2, name: 'Ready?' })).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Tell us about it' })).toBeNull()
})

test('videos play as muted video, pictures as pictures', () => {
  mockMedia({})
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
  const { container } = render(<Showreel media={['/clip.mp4', '/a.webp']} />)
  expect(container.querySelector('video')).toHaveAttribute('src', '/clip.mp4')
  expect(container.querySelector('video')!.muted).toBe(true)
  expect(container.querySelector('img[src="/a.webp"]')).toBeInTheDocument()
})

test('the reel cuts from shot to shot, and stops when paused', () => {
  mockMedia({})
  const observer = mockObserver()
  vi.useFakeTimers()
  const { container } = render(<Showreel media={media} />)
  observer.show()
  expect(showing(container)).toBe('/a.webp')
  act(() => vi.advanceTimersByTime(1100))
  expect(showing(container)).toBe('/b.webp')
  fireEvent.click(screen.getByRole('button', { name: 'Pause' }))
  act(() => vi.advanceTimersByTime(5000))
  expect(showing(container)).toBe('/b.webp')
})

test('with reduced motion nothing cuts and there is nothing to pause', () => {
  mockMedia({ '(prefers-reduced-motion: reduce)': true })
  vi.useFakeTimers()
  const { container } = render(<Showreel media={media} />)
  act(() => vi.advanceTimersByTime(5000))
  expect(showing(container)).toBe('/a.webp')
  expect(screen.queryByRole('button', { name: 'Pause' })).toBeNull()
})

test('the words are in the server HTML', () => {
  const html = renderToString(<Showreel media={media} />)
  expect(html).toContain('quiet launches.')
  expect(html).toContain('Got something worth shouting about?')
})
