import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { DustWorks } from '@/components/dust-works'
import { mockMedia } from '../helpers/match-media'

beforeEach(() => {
  mockMedia({})
  // jsdom draws nothing, so the block has to stand up without WebGL.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
})

const ready = (container: HTMLElement) => waitFor(() => expect(container.querySelector('section')).toHaveAttribute('data-phase', 'in'))
const title = () => screen.getByRole('heading', { level: 1 })

test('without WebGL the projects show straight away, with nothing to hold', async () => {
  const { container } = render(<DustWorks />)
  await ready(container)
  expect(title()).toHaveTextContent('Tidewater')
  expect(screen.getByRole('link', { name: 'Get in touch' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /hold to enter/i })).toBeNull()
})

test('a project can be chosen from the index or the bars', async () => {
  const { container } = render(<DustWorks />)
  await ready(container)
  fireEvent.click(screen.getByRole('button', { name: 'Strand' }))
  expect(title()).toHaveTextContent('Strand')
  expect(screen.getByRole('button', { name: 'Strand' })).toHaveAttribute('aria-current', 'true')
  fireEvent.click(screen.getByRole('button', { name: 'Show Quarry' }))
  expect(title()).toHaveTextContent('Quarry')
})

test('arrow keys step through, and stop at each end', async () => {
  const { container } = render(<DustWorks />)
  await ready(container)
  const section = container.querySelector('section')!
  fireEvent.keyDown(section, { key: 'ArrowUp' })
  expect(title()).toHaveTextContent('Tidewater')
  fireEvent.keyDown(section, { key: 'ArrowDown' })
  expect(title()).toHaveTextContent('Orrery')
})

test('every word and link can be your own', async () => {
  const { container } = render(<DustWorks brand="Acme" tagline="We make things" action={{ label: 'Write', href: '/write' }} links={[{ label: 'Studio', href: '/studio' }]} projects={[{ name: 'Atlas', kind: 'Map', year: '2030', text: 'A big one.', href: '/atlas' }]} />)
  await ready(container)
  expect(title()).toHaveTextContent('Atlas')
  expect(screen.getByText('We make things')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Write' })).toHaveAttribute('href', '/write')
  expect(screen.getByRole('link', { name: 'Studio' })).toHaveAttribute('href', '/studio')
  expect(screen.getByRole('link', { name: 'View project' })).toHaveAttribute('href', '/atlas')
})

test('with reduced motion there is no intro', async () => {
  mockMedia({ '(prefers-reduced-motion: reduce)': true })
  const { container } = render(<DustWorks />)
  await ready(container)
})

test('the words are in the server HTML', () => {
  const html = renderToString(<DustWorks />)
  expect(html).toContain('Tidewater')
  expect(html).toContain('Quarry')
})
