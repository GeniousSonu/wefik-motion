import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { demos } from '@/catalog/demos'
import { navigation } from '@/catalog/navigation'
import { Playground } from '@/components/docs/Playground'
import { Segmented } from '@/components/docs/Segmented'
import { Sidebar } from '@/components/docs/Sidebar'

demos.none = () => <p>preview</p>

const path = '/components/gpu-pod-card'
vi.mock('next/navigation', () => ({ usePathname: () => path }))

const aside = () => within(screen.getByRole('complementary'))

test('the sidebar holds the guides and every component, and marks the current page', async () => {
  render(<Sidebar groups={navigation} />)
  // Only the group with the current page is open; the others open on a click.
  expect(aside().getByRole('link', { name: /GPU Pod Card/ })).toHaveAttribute('aria-current', 'page')
  expect(aside().queryByRole('link', { name: 'Installation' })).toBeNull()
  await userEvent.click(aside().getByRole('button', { name: /Start here/ }))
  expect(aside().getByRole('link', { name: 'Installation' })).toHaveAttribute('href', '/docs/installation')
  await userEvent.click(aside().getByRole('button', { name: /Navigation/ }))
  expect(aside().getByRole('link', { name: 'Glass Dock' })).not.toHaveAttribute('aria-current')
})

test('a sidebar group can be folded away, and only one is open at a time', async () => {
  render(<Sidebar groups={navigation} />)
  const cards = aside().getByRole('button', { name: /Cards/ })
  expect(cards).toHaveAttribute('aria-expanded', 'true')
  await userEvent.click(cards)
  expect(cards).toHaveAttribute('aria-expanded', 'false')
  await userEvent.click(aside().getByRole('button', { name: /Buttons/ }))
  expect(aside().getByRole('button', { name: /Buttons/ })).toHaveAttribute('aria-expanded', 'true')
  expect(cards).toHaveAttribute('aria-expanded', 'false')
})

test('the sidebar filter narrows the list and opens the groups with a match', async () => {
  render(<Sidebar groups={navigation} />)
  await userEvent.type(aside().getByRole('searchbox', { name: 'Filter the list' }), 'glass')
  expect(aside().getByRole('link', { name: 'Glass Dock' })).toBeInTheDocument()
  expect(aside().queryByRole('link', { name: /GPU Pod Card/ })).toBeNull()
})

test('a segmented switch shows one panel at a time', async () => {
  render(<Segmented label="Install with" options={[{ label: 'CLI', panel: <p>command</p> }, { label: 'Manual', panel: <p>files</p> }]} />)
  expect(screen.getByText('command')).toBeVisible()
  expect(screen.getByText('files')).not.toBeVisible()
  await userEvent.click(screen.getByRole('button', { name: 'Manual' }))
  expect(screen.getByRole('button', { name: 'Manual' })).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByText('files')).toBeVisible()
  expect(screen.getByText('command')).not.toBeVisible()
})

test('the playground can swap the preview for the code and keeps the settings', async () => {
  render(<Playground name="none" componentName="X" controls={[{ type: 'boolean', prop: 'on', label: 'On', default: true }]} props={[]} code={<p>source here</p>} />)
  await userEvent.click(screen.getByRole('checkbox', { name: 'On' }))
  await userEvent.click(screen.getByRole('button', { name: 'Code' }))
  expect(screen.getByText('source here')).toBeVisible()
  await userEvent.click(screen.getByRole('button', { name: 'Preview' }))
  expect(screen.getByRole('checkbox', { name: 'On' })).not.toBeChecked()
})

test('the sidebar leaves out backgrounds, which have their own page in the header', () => {
  expect(navigation.map((group) => group.id)).not.toContain('backgrounds')
  expect(navigation.flatMap((group) => group.items).some((item) => item.href === '/components/caustics')).toBe(false)
})
