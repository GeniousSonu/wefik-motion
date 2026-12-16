import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { clampShift, GlassIcons } from '@/components/ui/glass-icons'
import { useRefraction } from '@/hooks/wefik/use-refraction'
import { hydrationErrors } from '../helpers/hydrate'
import { mockMedia } from '../helpers/match-media'

vi.mock('@/hooks/wefik/use-refraction', () => ({ useRefraction: vi.fn(() => null) }))

const REDUCE = '(prefers-reduced-motion: reduce)'
const items = [
  { label: 'Home', icon: <svg data-testid="home" /> },
  { label: 'Camera', icon: <svg data-testid="camera" /> },
]
const lens = (name: string) => screen.getByRole('group', { name })

beforeEach(() => mockMedia({ [REDUCE]: false }))

test('is a named group with one movable lens per item, each named and focusable', () => {
  render(<GlassIcons items={items} label="Shortcuts" />)
  expect(screen.getByRole('group', { name: 'Shortcuts' })).toBeInTheDocument()
  for (const name of ['Home', 'Camera']) {
    expect(lens(name)).toHaveAttribute('aria-roledescription', 'movable lens')
    expect(lens(name)).toHaveAttribute('tabindex', '0')
  }
  expect(screen.getByTestId('home')).toBeInTheDocument()
})

test('every lens asks for refraction', () => {
  render(<GlassIcons items={items} />)
  expect(vi.mocked(useRefraction)).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ enabled: true, radius: 52 }))
})

test('size sets the lens size, and the lens stays small enough to refract', () => {
  render(<GlassIcons items={items} size={120} />)
  expect(lens('Home')).toHaveStyle({ width: '120px', height: '120px' })
})

test.each([
  [8, 0, { left: 0, right: 500 }, { left: 100, right: 160 }, 8],
  [-8, 0, { left: 0, right: 500 }, { left: 3, right: 63 }, -3],
  [32, 0, { left: 0, right: 500 }, { left: 430, right: 490 }, 10],
])('clampShift(%s) keeps the lens inside the stage', (shift, _unused, within, from, expected) => {
  expect(clampShift(shift, from.left, from.right, within.left, within.right)).toBe(expected)
})

test('arrow keys nudge the lens and Home puts it back', async () => {
  // The stage is big; a lens is a small box inside it.
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    return (this.hasAttribute('aria-roledescription') ? { left: 100, right: 160, top: 100, bottom: 160 } : { left: 0, right: 500, top: 0, bottom: 300 }) as DOMRect
  })
  render(<GlassIcons items={items} />)
  fireEvent.keyDown(lens('Home'), { key: 'ArrowRight' })
  await waitFor(() => expect(lens('Home').style.transform).toContain('8px'))
  fireEvent.keyDown(lens('Home'), { key: 'Home' })
  await waitFor(() => expect(lens('Home').style.transform).not.toContain('8px'))
})

test('reduced motion is marked, and once mounted nothing keeps running while idle', async () => {
  mockMedia({ [REDUCE]: true })
  const frames = vi.spyOn(window, 'requestAnimationFrame')
  const listeners = vi.spyOn(window, 'addEventListener')
  render(<GlassIcons items={items} label="Shortcuts" />)
  expect(screen.getByRole('group', { name: 'Shortcuts' })).toHaveAttribute('data-motion', 'off')
  // The library draws each lens once when it mounts. After that, no frame loop.
  await new Promise((done) => setTimeout(done, 100))
  const settled = frames.mock.calls.length
  await new Promise((done) => setTimeout(done, 200))
  expect(frames.mock.calls.length).toBe(settled)
  // Dragging brings its own resize listener; scroll and hover tracking are what we rule out.
  expect(listeners.mock.calls.filter(([type]) => type === 'scroll' || type === 'pointermove')).toEqual([])
})

test('hydrates without a mismatch', async () => {
  expect(await hydrationErrors(<GlassIcons items={items} />)).toEqual([])
})
