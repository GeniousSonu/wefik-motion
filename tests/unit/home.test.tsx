import { categoryHref } from '@/catalog/href'
import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { categoryLabels } from '@/catalog/categories'
import { catalog } from '@/catalog/index'
import HomePage from '@/app/page'
import { mockMedia } from '../helpers/match-media'
import { mockObserver } from '../helpers/observer'

const push = vi.fn()
vi.mock('next/navigation', () => ({ usePathname: () => '/', useRouter: () => ({ push }) }))
// The real components are tested on their own; here they only need to show what they were given.
vi.mock('@/catalog/demos', () => ({
  demos: new Proxy({}, { get: (_, name) => (props: Record<string, unknown>) => <output data-demo={String(name)}>{JSON.stringify(props)}</output> }),
}))

let onScreen: ReturnType<typeof mockObserver>
beforeEach(() => {
  push.mockClear()
  mockMedia({ '(prefers-reduced-motion: reduce)': true })
  onScreen = mockObserver()
})
// Live components mount only once on screen, so say they are.
const renderHome = () => {
  render(<HomePage />)
  onScreen.show()
}

const section = (name: string) => within(screen.getByRole('region', { name }))
const categories = [...new Set(catalog.map((item) => item.category))]
const drawing = (region: string, name: string) => section(region).getByRole('group', { name: new RegExp(`^${name}`) })

test('one headline, then a heading for every section in order', () => {
  renderHome()
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Motion that unfolds.')
  expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual(['All you need to move an interface.', 'Tune it here, ship it as it looks.', 'Scroll, and it plays. WASP reads the bar.', 'Ten ways to arrive. Pick one by feel.', 'Change a number. Watch it move.', `Move faster with ${catalog.length} components.`, 'Built in the open. Yours to change.', 'From the docs. Start here.', 'Ready for you and your project.'])
})

test('every category is a plain link under the hero and in the footer', () => {
  renderHome()
  for (const category of categories) {
    const name = categoryLabels[category]
    const href = categoryHref(category)
    expect(section('Categories').getByRole('link', { name })).toHaveAttribute('href', href)
    expect(within(screen.getByRole('contentinfo')).getAllByRole('link', { name })[0]).toHaveAttribute('href', href)
  }
})

test('the rack picks a category, keeps its link when let go, and opens it on Enter', () => {
  renderHome()
  const rack = drawing('What you get', 'Category rack')
  fireEvent.keyDown(rack, { key: 'ArrowRight' })
  const href = section('What you get').getByRole('link', { name: /^Open / }).getAttribute('href')!
  expect(href).toMatch(/^\/components\/category\//)
  fireEvent.keyDown(rack, { key: 'Enter' })
  expect(push).toHaveBeenCalledWith(href)
  fireEvent.keyDown(rack, { key: 'Escape' })
  expect(section('What you get').getByRole('link', { name: /^Open / })).toHaveAttribute('href', href)
})

test('a panel title opens its panel', async () => {
  renderHome()
  const own = section('What you get').getByRole('button', { name: 'Own' })
  expect(own).toHaveAttribute('aria-pressed', 'false')
  await userEvent.click(own)
  expect(own).toHaveAttribute('aria-pressed', 'true')
})

test('copying the install command sends it down the belt, a blocked copy does not', async () => {
  const user = userEvent.setup()
  renderHome()
  const install = section('What you get')
  expect(install.getByText(/^npx shadcn@latest add .*magnetic-button\.json$/)).toHaveAttribute('tabindex', '0')
  expect(install.getByText(/Checked in Next\.js and Vite/)).toBeInTheDocument()
  const write = vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('blocked'))
  await user.click(install.getByRole('button', { name: 'Copy install command' }))
  expect(drawing('What you get', 'Install belt')).not.toHaveTextContent('delivered')
  write.mockResolvedValueOnce()
  await user.click(install.getByRole('button', { name: 'Copy install command' }))
  expect(drawing('What you get', 'Install belt')).toHaveTextContent('delivered')
})

test('the files a component installs are listed beside the layers', () => {
  renderHome()
  const files = section('What you get').getAllByRole('listitem').map((item) => item.textContent)
  expect(files).toEqual(['components/ui/magnetic-button.tsx', 'lib/utils.ts', 'hooks/wefik/use-motion-safe.ts', 'hooks/wefik/use-fine-pointer.ts', 'lib/wefik/springs.ts'])
})

test('the toolbar recolours the live component', async () => {
  renderHome()
  const playground = section('Playground')
  await userEvent.click(playground.getByRole('button', { name: 'Tint Gold' }))
  expect(playground.getByRole('group', { name: 'Live component' })).toHaveTextContent('#e9c46a')
})

test('the sliders and the desk both reshape the live component', () => {
  renderHome()
  const playground = section('Playground')
  const demo = () => JSON.parse(playground.getByRole('group', { name: 'Live component' }).querySelector('output')!.textContent!)
  const desk = drawing('Playground', 'Settings desk')
  const before = desk.innerHTML
  fireEvent.change(playground.getByRole('slider', { name: 'Speed', hidden: true }), { target: { value: '2.5' } })
  expect(demo().speed).toBe(2.5)
  expect(desk.innerHTML).not.toBe(before)
  fireEvent.keyDown(desk, { key: 'ArrowRight' })
  expect(demo().speed).not.toBe(2.5)
})

test('the page ends with a way in, and claims nothing we cannot back', () => {
  renderHome()
  expect(section('Get started').getByRole('link', { name: 'Browse components' })).toHaveAttribute('href', '/components')
  expect(document.querySelectorAll('[data-slot="line-figure"]')).toHaveLength(5)
  expect(section('Featured').getAllByRole('article')).toHaveLength(6)
  expect(document.body.textContent).not.toMatch(/trusted by|testimonial|\d+k\+|stars/i)
})

test('the panels carry on switching after the pointer has passed over them', () => {
  mockMedia({ '(prefers-reduced-motion: reduce)': false })
  renderHome()
  const panels = screen.getByRole('region', { name: 'What you get' })
  const install = section('What you get').getByRole('button', { name: 'Install' })
  fireEvent.pointerEnter(install.closest('article')!.parentElement!)
  fireEvent.pointerLeave(install.closest('article')!.parentElement!)
  // jsdom has no AnimationEvent, so React listens for the prefixed name.
  fireEvent(panels.querySelector('.panel-progress')!, new Event('webkitAnimationEnd', { bubbles: true }))
  expect(install).toHaveAttribute('aria-pressed', 'true')
})

test('the featured tiles are the chosen six', () => {
  renderHome()
  const titles = section('Featured').getAllByRole('article').map((tile) => tile.querySelector('h3')!.textContent)
  expect(titles).toEqual(['Helix Loader', 'Halftone Card', 'Line Gears', 'Light Lines', 'Stepped Glass', 'Glitch Text'])
})
