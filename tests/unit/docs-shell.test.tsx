import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { demos } from '@/catalog/demos'
import { backgroundNavigation, navigation } from '@/catalog/navigation'
import { Playground } from '@/components/docs/Playground'
import { Segmented } from '@/components/docs/Segmented'
import { Sidebar } from '@/components/docs/Sidebar'

demos.none = () => <p>preview</p>

let path = '/components/gpu-pod-card'
vi.mock('next/navigation', () => ({ usePathname: () => path }))
afterEach(() => {
  path = '/components/gpu-pod-card'
})

const aside = () => within(screen.getByRole('complementary'))

test('the sidebar holds the guides and every component, and marks the current page', async () => {
  render(<Sidebar groups={navigation} />)
  // Every section is open: no clicks to reach a page.
  expect(aside().getByRole('link', { name: /GPU Pod Card/ })).toHaveAttribute('aria-current', 'page')
  expect(aside().getByRole('link', { name: 'Installation' })).toHaveAttribute('href', '/docs/installation')
  expect(aside().getByRole('link', { name: /Glass Dock/ })).not.toHaveAttribute('aria-current')
  expect(aside().queryByRole('button', { name: /Cards/ })).toBeNull()
})

test('the sidebar can be hidden and brought back, and the choice is remembered', async () => {
  const { unmount } = render(<Sidebar groups={navigation} />)
  await userEvent.click(aside().getByRole('button', { name: 'Hide sidebar' }))
  expect(screen.queryByRole('complementary')).toBeNull()
  expect(screen.getByRole('button', { name: 'Show sidebar' })).toHaveFocus()
  unmount()
  render(<Sidebar groups={navigation} />)
  await userEvent.click(screen.getByRole('button', { name: 'Show sidebar' }))
  expect(aside().getByRole('button', { name: 'Hide sidebar' })).toHaveFocus()
  localStorage.clear()
})

test('each section heading opens its category page; the guides have none', () => {
  render(<Sidebar groups={navigation} />)
  for (const group of navigation.filter((entry) => entry.id !== 'start')) {
    expect(aside().getByRole('link', { name: new RegExp(`^${group.label}\\s*\\d`) })).toHaveAttribute('href', `/components/category/${group.id}`)
  }
  expect(aside().queryByRole('link', { name: /^Start here/ })).toBeNull()
})

test('the "[" key hides and shows the sidebar, but not while typing', async () => {
  localStorage.clear()
  render(<Sidebar groups={navigation} />)
  await userEvent.type(aside().getByRole('searchbox'), '[[')
  expect(screen.getByRole('complementary')).toBeInTheDocument()
  ;(document.activeElement as HTMLElement).blur()
  await userEvent.keyboard('[[')
  expect(screen.queryByRole('complementary')).toBeNull()
  await userEvent.keyboard('[[')
  expect(screen.getByRole('complementary')).toBeInTheDocument()
  localStorage.clear()
})

test('beside a background the sidebar lists the guides and backgrounds only', () => {
  localStorage.clear()
  path = '/backgrounds/light-fall'
  render(<Sidebar groups={backgroundNavigation} />)
  expect(backgroundNavigation.map((group) => group.id)).toEqual(['start', 'backgrounds'])
  expect(aside().getByRole('link', { name: /Light Fall/ })).toHaveAttribute('aria-current', 'page')
  expect(aside().getByRole('link', { name: /^Backgrounds\s*\d/ })).toHaveAttribute('href', '/backgrounds')
  expect(aside().queryByRole('link', { name: /Magnetic Button/ })).toBeNull()
})

test('an icon for each part of the library sits above the filter, with the current one marked', () => {
  localStorage.clear()
  path = '/backgrounds/light-fall'
  render(<Sidebar groups={backgroundNavigation} />)
  const switcher = within(aside().getByRole('list', { name: 'Library sections' }))
  expect(switcher.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(['/components', '/backgrounds', '/templates', '/blocks', '/landing-pages'])
  expect(switcher.getByRole('link', { name: 'Backgrounds' })).toHaveAttribute('data-active')
  expect(switcher.getByRole('link', { name: 'Components' })).not.toHaveAttribute('data-active')
})

test('a component is marked New for 7 days after it joins', () => {
  const groups = [{ id: 'buttons' as const, label: 'Buttons', items: [{ href: '/components/a', title: 'Alpha', added: '2026-01-01' }] }]
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-01-07T12:00:00Z'))
  const first = render(<Sidebar groups={groups} />)
  expect(aside().getByRole('link', { name: /Alpha/ })).toHaveTextContent('New')
  first.unmount()
  vi.setSystemTime(new Date('2026-01-08T12:00:00Z'))
  render(<Sidebar groups={groups} />)
  expect(aside().getByRole('link', { name: /Alpha/ })).not.toHaveTextContent('New')
  vi.useRealTimers()
})

test('every component has the day it joined', () => {
  for (const item of navigation.filter((group) => group.id !== 'start').flatMap((group) => group.items)) expect(item.added, item.title).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  for (const item of backgroundNavigation[1].items) expect(item.added, item.title).toBeTruthy()
})

test('each sidebar section is named by its heading', () => {
  render(<Sidebar groups={navigation} />)
  for (const group of navigation) expect(within(aside().getByRole('list', { name: new RegExp(`^${group.label}`) })).getAllByRole('link')).toHaveLength(group.items.length)
})

test('the sidebar filter narrows the list', async () => {
  render(<Sidebar groups={navigation} />)
  await userEvent.type(aside().getByRole('searchbox', { name: 'Filter the list' }), 'glass')
  expect(aside().getByRole('link', { name: /Glass Dock/ })).toBeInTheDocument()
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
