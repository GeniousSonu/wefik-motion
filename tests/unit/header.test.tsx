import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Header } from '@/components/docs/Header'
import { Playground } from '@/components/docs/Playground'
import { Tooltip } from '@/components/docs/Tooltip'
import { mockMedia } from '../helpers/match-media'

vi.mock('next/navigation', () => ({ usePathname: () => '/components/glass-dock', useRouter: () => ({ push: vi.fn() }) }))

test('five plain links sit by the logo, with theme and search after them', () => {
  render(<Header />)
  const nav = within(screen.getByRole('navigation', { name: 'Main' }))
  expect(nav.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(['/components', '/backgrounds', '/blocks', '/wasp', '/docs/getting-started'])
  expect(nav.getByRole('link', { name: 'Components' })).toHaveAttribute('aria-current', 'page')
  expect(nav.getByRole('link', { name: 'Blocks' })).not.toHaveAttribute('aria-current')
  const order = [nav.getByRole('link', { name: 'Docs' }), nav.getByRole('button', { name: 'Toggle colour theme' }), nav.getByRole('button', { name: /search/i })]
  order.slice(1).forEach((node, index) => expect(order[index].compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy())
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
