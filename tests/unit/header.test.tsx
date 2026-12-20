import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Header } from '@/components/docs/Header'
import { Playground } from '@/components/docs/Playground'
import { Tooltip } from '@/components/docs/Tooltip'
import { mockMedia } from '../helpers/match-media'

vi.mock('next/navigation', () => ({ usePathname: () => '/components/glass-dock', useRouter: () => ({ push: vi.fn() }) }))

test('the two dropdowns sit by the logo, with theme and search after them', () => {
  render(<Header />)
  const nav = within(screen.getByRole('navigation', { name: 'Main' }))
  expect(nav.queryAllByRole('link')).toHaveLength(0)
  expect(nav.getByRole('button', { name: 'Library' })).toHaveAttribute('data-current')
  expect(nav.getByRole('button', { name: 'Explore' })).not.toHaveAttribute('data-current')
  const order = [nav.getByRole('button', { name: 'Explore' }), nav.getByRole('button', { name: 'Toggle colour theme' }), nav.getByRole('button', { name: /search/i })]
  order.slice(1).forEach((node, index) => expect(order[index].compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy())
})

test.each([
  ['Library', ['/components', '/backgrounds', '/blocks', '/templates', '/landing-pages']],
  ['Explore', ['/docs/getting-started', '/docs/changelog', '/docs/installation']],
])('%s opens its links on hover, and keys toggle it', async (name, hrefs) => {
  render(<Header />)
  const nav = within(screen.getByRole('navigation', { name: 'Main' }))
  const button = nav.getByRole('button', { name })
  await userEvent.hover(button)
  expect(button).toHaveAttribute('aria-expanded', 'true')
  expect(nav.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(hrefs)
  for (const link of nav.getAllByRole('link')) expect(link.querySelector('svg')).not.toBeNull()
  // Clicking what hovering opened keeps it open.
  await userEvent.click(button)
  expect(button).toHaveAttribute('aria-expanded', 'true')
  await userEvent.unhover(button)
  expect(nav.queryAllByRole('link')).toHaveLength(0)
  button.focus()
  await userEvent.keyboard('{Enter}')
  expect(button).toHaveAttribute('aria-expanded', 'true')
  await userEvent.keyboard('{Escape}')
  expect(nav.queryAllByRole('link')).toHaveLength(0)
  expect(button).toHaveFocus()
  await userEvent.keyboard('{Enter}{Enter}')
  expect(button).toHaveAttribute('aria-expanded', 'false')
})

test('opening one dropdown closes the other, and so does clicking away', async () => {
  render(<Header />)
  const nav = within(screen.getByRole('navigation', { name: 'Main' }))
  await userEvent.click(nav.getByRole('button', { name: 'Library' }))
  await userEvent.click(nav.getByRole('button', { name: 'Explore' }))
  expect(nav.getByRole('button', { name: 'Library' })).toHaveAttribute('aria-expanded', 'false')
  await userEvent.unhover(nav.getByRole('button', { name: 'Explore' }))
  expect(nav.queryAllByRole('link')).toHaveLength(0)
  // Opened by key or tap, it closes on a click elsewhere.
  nav.getByRole('button', { name: 'Explore' }).focus()
  await userEvent.keyboard('{Enter}')
  await userEvent.click(document.body)
  expect(nav.queryAllByRole('link')).toHaveLength(0)
})

test('a tooltip is only for the eyes; the button keeps its own name', () => {
  render(
    <Tooltip label="Phone">
      <button type="button" aria-label="Phone view" />
    </Tooltip>,
  )
  expect(screen.getByText('Phone')).toHaveAttribute('aria-hidden', 'true')
  expect(screen.getByRole('button', { name: 'Phone view' })).toBeInTheDocument()
})

test('no button uses the browser tooltip', () => {
  mockMedia({})
  const { container } = render(<Playground name="magnetic-button" componentName="MagneticButton" controls={[]} props={[]} />)
  render(<Header />)
  expect(container.ownerDocument.querySelectorAll('button[title], a[title]')).toHaveLength(0)
})
