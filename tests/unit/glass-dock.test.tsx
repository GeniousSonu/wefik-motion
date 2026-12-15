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
  expect(home().style.transform).toBe('scale(1.5)')
  fireEvent.blur(home())
  expect(home().style.transform).toBe('')
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ left: 0, width: 40 } as DOMRect)
  fireEvent.pointerMove(screen.getByRole('list'), { clientX: 20 })
  expect(home().style.transform).toBe('scale(1.5)')
  fireEvent.pointerLeave(screen.getByRole('list'))
  expect(home().style.transform).toBe('')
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
