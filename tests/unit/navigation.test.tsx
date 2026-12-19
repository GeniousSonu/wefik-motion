import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { LineIndex } from '@/components/ui/line-index'
import { MorphMenu } from '@/components/ui/morph-menu'
import { OrbitMenu, orbitPosition } from '@/components/ui/orbit-menu'
import { mockMedia } from '../helpers/match-media'
import { mockObserver } from '../helpers/observer'

beforeEach(() => {
  mockMedia({ '(prefers-reduced-motion: reduce)': true })
  mockObserver()
})

const links = [{ label: 'Home', href: '#home' }, { label: 'Docs', href: '#docs' }]
const button = (name: string) => screen.getByRole('button', { name })

test('Morph Menu opens one panel at a time and Escape returns to its heading', async () => {
  render(<MorphMenu items={[{ label: 'Product', links: [{ label: 'Features', href: '#f' }] }, { label: 'Docs', links: [{ label: 'Install', href: '#i' }] }]} />)
  await userEvent.click(button('Product'))
  expect(button('Product')).toHaveAttribute('aria-expanded', 'true')
  expect(screen.getByRole('link', { name: 'Features' })).toBeInTheDocument()
  await userEvent.click(button('Docs'))
  expect(button('Product')).toHaveAttribute('aria-expanded', 'false')
  expect(screen.getByRole('link', { name: 'Install' })).toBeInTheDocument()
  await userEvent.keyboard('{Escape}')
  expect(button('Docs')).toHaveAttribute('aria-expanded', 'false')
  expect(button('Docs')).toHaveFocus()
})

test('Orbit Menu spreads items on its arc and keeps them inert while closed', async () => {
  expect(orbitPosition(0, 3, 100, 180)).toEqual({ x: -100, y: -0 })
  expect(orbitPosition(1, 3, 100, 180)).toEqual({ x: 0, y: -100 })
  expect(orbitPosition(0, 1, 100, 180)).toEqual({ x: 0, y: -100 })
  const onSelect = vi.fn()
  const { container } = render(<OrbitMenu items={[{ label: 'Share', icon: 'S', onSelect }]} />)
  expect(container.querySelector('ul')).toHaveAttribute('inert')
  await userEvent.click(button('Open menu'))
  expect(container.querySelector('ul')).not.toHaveAttribute('inert')
  await userEvent.click(button('Share'))
  expect(onSelect).toHaveBeenCalled()
  expect(button('Open menu')).toHaveAttribute('aria-expanded', 'false')
})

test('Line Index lights the divider of the link being pointed at', () => {
  const { container } = render(<LineIndex items={links} />)
  const lit = () => [...container.querySelectorAll('path.hi')]
  const rest = lit()[0]
  expect(lit()).toHaveLength(2)
  fireEvent.focus(screen.getByRole('link', { name: 'Docs' }))
  expect(lit()).toHaveLength(2)
  expect(lit()[0]).not.toBe(rest)
  expect(screen.getByRole('status')).toHaveTextContent('section 2')
})

test('the links are in the server-rendered page', () => {
  expect(renderToString(<LineIndex items={links} />)).toContain('Docs')
})
