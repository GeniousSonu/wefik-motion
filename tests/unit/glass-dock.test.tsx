import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { dockScale, GlassDock } from '@/components/ui/glass-dock'
import { mockMedia } from '../helpers/match-media'

const mouse = (fine = true) => mockMedia({ '(hover: hover) and (pointer: fine)': fine, '(prefers-reduced-motion: reduce)': false })
const onSelect = vi.fn()
const items = [
  { label: 'Home', icon: 'H', href: '/home' },
  { label: 'Search', icon: 'S', onSelect },
]
const home = () => screen.getByRole('link', { name: 'Home' })

test('dockScale is largest under the pointer and symmetric', () => {
  expect(dockScale(0, 120, 1.5)).toBe(1.5)
  expect(dockScale(120, 120, 1.5)).toBe(1)
  expect(dockScale(500, 120, 1.5)).toBe(1)
  expect(dockScale(-60, 120, 1.5)).toBe(dockScale(60, 120, 1.5))
})

test('items are named links and buttons', async () => {
  mouse()
  render(<GlassDock items={items} />)
  expect(home()).toHaveAttribute('href', '/home')
  await userEvent.click(screen.getByRole('button', { name: 'Search' }))
  expect(onSelect).toHaveBeenCalled()
  expect(screen.getByRole('navigation', { name: 'Dock' })).toBeInTheDocument()
})

test('pointer and keyboard focus both magnify', () => {
  mouse()
  render(<GlassDock items={items} />)
  fireEvent.focus(home())
  expect(home().style.transform).toBe('scale(1.6)')
  fireEvent.blur(home())
  expect(home().style.transform).toBe('')
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ left: 0, width: 40 } as DOMRect)
  fireEvent.pointerMove(screen.getByRole('list'), { clientX: 0 })
  expect(home().style.transform).toBe('scale(1.6)')
  fireEvent.pointerLeave(screen.getByRole('list'))
  expect(home().style.transform).toBe('')
})

test('neighbours move aside to make room, and come back', () => {
  mouse()
  render(<GlassDock items={items} />)
  const slot = home().closest('li')!
  fireEvent.pointerMove(screen.getByRole('list'), { clientX: 0 })
  expect(slot.style.transform).toMatch(/^translateX\(-/)
  fireEvent.pointerLeave(screen.getByRole('list'))
  expect(slot.style.transform).toBe('')
})

test('marks what is open and counts what is waiting', () => {
  mouse()
  render(<GlassDock items={[{ ...items[0], active: true }, { ...items[1], badge: 3 }]} />)
  expect(home()).toHaveAttribute('aria-current', 'page')
  expect(screen.getByRole('button', { name: 'Search, 3' })).toHaveTextContent('3')
})

test('does not scale on touch', () => {
  mouse(false)
  render(<GlassDock items={items} />)
  fireEvent.focus(home())
  expect(home().style.transform).toBe('')
})

test('server renders the items', () => {
  expect(renderToString(<GlassDock items={items} />)).toContain('Home')
})
