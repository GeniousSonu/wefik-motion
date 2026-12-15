import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { catalog } from '@/catalog/index'
import { navigation } from '@/catalog/navigation'
import { Footer } from '@/components/home/Footer'
import HomePage from '@/app/page'
import { mockMedia } from '../helpers/match-media'
import { mockObserver } from '../helpers/observer'

vi.mock('next/navigation', () => ({ usePathname: () => '/', useRouter: () => ({ push: vi.fn() }) }))
// The real components are tested on their own; here they only need to show what they were given.
vi.mock('@/catalog/demos', () => ({
  demos: new Proxy({}, { get: (_, name) => (props: Record<string, unknown>) => <output data-demo={String(name)}>{JSON.stringify(props)}</output> }),
}))

let onScreen: ReturnType<typeof mockObserver>
beforeEach(() => {
  mockMedia({})
  onScreen = mockObserver()
})
// Live components mount only once on screen, so say they are.
const renderHome = () => {
  render(<HomePage />)
  onScreen.show()
}

const section = (name: string) => within(screen.getByRole('region', { name }))

test('one headline, then a heading for every section in order', () => {
  renderHome()
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Motion that unfolds.')
  expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
    'Everything that moves, ready to install.',
    'Tune it right here.',
    expect.stringMatching(/^All \w+\.$/),
    'Built to be owned.',
    'Ready when you are.',
  ])
})

test('the hero offers the two ways forward and a command that can be copied', () => {
  renderHome()
  const hero = section('Introduction')
  expect(hero.getByRole('link', { name: 'Browse components' })).toHaveAttribute('href', '/components')
  expect(hero.getByRole('link', { name: 'How to install' })).toHaveAttribute('href', '/docs/installation')
  expect(hero.getByText(/^npx shadcn@latest add .*magnetic-button\.json$/)).toBeInTheDocument()
  expect(hero.getByRole('button', { name: 'Copy install command' })).toBeInTheDocument()
  // It scrolls sideways on a phone, so the keyboard has to be able to reach it.
  expect(hero.getByText(/^npx shadcn/)).toHaveAttribute('tabindex', '0')
})

test('the strip names every component once for readers and again, hidden, to loop', () => {
  renderHome()
  const strip = screen.getByRole('list', { name: 'Components' })
  expect(within(strip).getAllByRole('listitem')).toHaveLength(catalog.length)
  expect(strip.closest('[data-loop]')!.querySelector('[aria-hidden="true"]')).not.toBeNull()
})

test('the component cards show live components and link to their pages', () => {
  renderHome()
  const cards = section('Components').getAllByRole('article')
  expect(cards).toHaveLength(4)
  for (const card of cards) {
    expect(within(card).getByRole('link')).toHaveAttribute('href', expect.stringMatching(/^\/components\/[a-z-]+$/))
    expect(card.querySelector('[data-demo]')).not.toBeNull()
  }
})

test('the playground reshapes the live component through real controls', async () => {
  renderHome()
  const playground = section('Playground')
  const speed = playground.getByRole('slider', { name: 'Speed' })
  expect(playground.getByText('1.00')).toBeInTheDocument()
  fireEvent.change(speed, { target: { value: '1.25' } })
  expect(JSON.parse(playground.getByRole('group', { name: 'Live component' }).querySelector('output')!.textContent!).speed).toBe(1.25)
  await userEvent.click(playground.getByRole('button', { name: /^tint/i }))
  expect(playground.getByRole('textbox', { name: 'Hex color' })).toBeInTheDocument()
})

test('the facts come from the catalog, not from a guess', () => {
  renderHome()
  const facts = section('Facts')
  expect(facts.getByText(String(catalog.length))).toBeInTheDocument()
  expect(facts.getByText(/Next\.js and Vite/)).toBeInTheDocument()
})

test('nothing on the page claims customers, reviews or counts we do not have', () => {
  renderHome()
  expect(document.body.textContent).not.toMatch(/trusted by|testimonial|\d+k\+|stars/i)
})

test('the footer lists every component and the guides', () => {
  render(<Footer groups={navigation} />)
  const footer = within(screen.getByRole('contentinfo'))
  for (const { title } of catalog) expect(footer.getByRole('link', { name: title })).toBeInTheDocument()
  expect(footer.getByRole('link', { name: 'Changelog' })).toHaveAttribute('href', '/docs/changelog')
})

test('only decoration moves: the hero art and the strip are hidden from readers', () => {
  renderHome()
  expect(document.querySelector('svg[aria-hidden="true"]')).not.toBeNull()
  for (const moving of document.querySelectorAll('[data-loop] [aria-hidden="true"]')) expect(moving).not.toHaveAttribute('tabindex')
})
