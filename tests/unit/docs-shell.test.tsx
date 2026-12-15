import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { demos } from '@/catalog/demos'
import { navigation } from '@/catalog/navigation'
import { Playground } from '@/components/docs/Playground'
import { Segmented } from '@/components/docs/Segmented'
import { Sidebar } from '@/components/docs/Sidebar'

demos.none = () => <p>preview</p>

const path = '/components/tilt-card'
vi.mock('next/navigation', () => ({ usePathname: () => path }))

const aside = () => within(screen.getByRole('complementary'))

test('the sidebar holds the guides and every component, and marks the current page', () => {
  render(<Sidebar groups={navigation} />)
  expect(aside().getByRole('link', { name: 'Installation' })).toHaveAttribute('href', '/docs/installation')
  expect(aside().getByRole('link', { name: '3D Tilt Card' })).toHaveAttribute('aria-current', 'page')
  expect(aside().getByRole('link', { name: 'Glass Dock' })).not.toHaveAttribute('aria-current')
})

test('a sidebar group can be folded away', async () => {
  render(<Sidebar groups={navigation} />)
  const group = aside().getByText('Buttons').closest('details')!
  expect(group.open).toBe(true)
  await userEvent.click(aside().getByText('Buttons'))
  expect(group.open).toBe(false)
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
