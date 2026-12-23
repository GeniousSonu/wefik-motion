import { categoryHref } from '@/catalog/href'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { categoryLabels } from '@/catalog/categories'
import { catalog } from '@/catalog/index'
import HomePage from '@/app/page'
import { indexPages, pages } from '@/lib/pages'
import { manualInstall } from '@/lib/source'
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
  expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual(['All you need to move an interface.', 'Tune it here, ship it as it looks.', 'Scroll, and it plays. WASP reads the bar.', 'Ten ways to arrive. Pick one by feel.', 'Change a number. Watch it move.', `Move faster with ${catalog.length} components.`, 'No lock-in. Yours to change.', 'From the docs. Start here.', 'Ready for you and your project.'])
})

test('every category is a plain link under the hero', () => {
  renderHome()
  for (const category of categories) expect(section('Categories').getByRole('link', { name: categoryLabels[category] })).toHaveAttribute('href', categoryHref(category))
})

test('the footer has four short groups, and only leads to pages that exist', () => {
  renderHome()
  const footer = within(screen.getByRole('contentinfo'))
  expect(footer.getAllByRole('navigation').map((group) => group.getAttribute('aria-label'))).toEqual(['Library', 'WASP', 'Learn', 'Company'])
  const known = new Set([...pages, ...indexPages].map((page) => page.href))
  for (const link of footer.getAllByRole('link')) {
    const href = link.getAttribute('href')!
    if (href.startsWith('/')) expect(known, href).toContain(href)
    else expect(href).toBe('https://wefik.in')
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

const tab = (name: string) => section('What you get').getByRole('tab', { name })

test('one card is mounted at a time, and the arrow keys move between the tabs', async () => {
  const user = userEvent.setup()
  renderHome()
  expect(section('What you get').getAllByRole('group')).toHaveLength(1)
  await user.click(tab('Own'))
  expect(tab('Own')).toHaveAttribute('aria-selected', 'true')
  expect(drawing('What you get', 'File stack')).toBeInTheDocument()
  // The old one is there while it fades, out of reach, and then it is gone.
  await waitFor(() => expect(section('What you get').queryByRole('group', { name: /^Category rack/ })).toBeNull())
  await user.keyboard('{ArrowRight}')
  expect(tab('Move')).toHaveFocus()
  expect(tab('Move')).toHaveAttribute('aria-selected', 'true')
  await user.keyboard('{ArrowRight}')
  expect(tab('Browse')).toHaveFocus()
  await user.keyboard('{End}')
  expect(tab('Move')).toHaveFocus()
  expect(section('What you get').getAllByRole('tab').filter((each) => each.tabIndex === 0)).toHaveLength(1)
})

test('copying the install command sends it down the belt, a blocked copy does not', async () => {
  const user = userEvent.setup()
  renderHome()
  await user.click(tab('Install'))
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

test('the files listed are the ones the installer adds', async () => {
  renderHome()
  await userEvent.click(tab('Own'))
  const files = section('What you get').getAllByRole('listitem').map((item) => item.textContent!)
  const { files: installed } = await manualInstall(catalog.find((item) => item.name === 'magnetic-button')!)
  expect([...files].sort()).toEqual(installed.map((file) => file.destination).sort())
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
  expect(document.querySelectorAll('[data-slot="line-figure"]')).toHaveLength(2)
  expect(section('Featured').getAllByRole('article')).toHaveLength(6)
  expect(document.body.textContent).not.toMatch(/trusted by|testimonial|\d+k\+|stars/i)
})

test('the cards play by themselves until someone chooses one, and never with reduced motion', async () => {
  mockMedia({ '(prefers-reduced-motion: reduce)': false })
  renderHome()
  const bar = () => document.querySelector('.showcase-progress')
  const end = (animationName: string) => {
    // jsdom has no AnimationEvent, so React listens for the prefixed name.
    const event = new Event('webkitAnimationEnd', { bubbles: true })
    fireEvent(bar()!, Object.assign(event, { animationName }))
  }
  // Near the end the next card is made ready, out of sight, and then it takes over.
  end('showcase-ready')
  expect(tab('Browse')).toHaveAttribute('aria-selected', 'true')
  expect(document.querySelectorAll('.showcase-panel')).toHaveLength(2)
  end('showcase-progress')
  expect(tab('Install')).toHaveAttribute('aria-selected', 'true')
  await userEvent.click(tab('Move'))
  expect(bar()).toBeNull()
})

test('with reduced motion the cards wait to be chosen', () => {
  renderHome()
  expect(document.querySelector('.showcase-progress')).toBeNull()
})

test('the featured tiles are the chosen six', () => {
  renderHome()
  const titles = section('Featured').getAllByRole('article').map((tile) => tile.querySelector('h3')!.textContent)
  expect(titles).toEqual(['Helix Loader', 'Halftone Card', 'Line Gears', 'Light Lines', 'Stepped Glass', 'Glitch Text'])
})
