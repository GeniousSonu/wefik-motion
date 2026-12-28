import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { catalog } from '@/catalog/index'
import { SearchDialog } from '@/components/docs/SearchDialog'
import { searchCatalog } from '@/lib/search'
import { mockMedia } from '../helpers/match-media'

const push = vi.fn()
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }))

const items = [
  { name: 'aurora', title: 'Aurora', description: 'Drifting colour', category: 'backgrounds' },
  { name: 'dock', title: 'Glass Dock', description: 'Like an aurora of icons', category: 'navigation' },
] as const

beforeEach(() => {
  push.mockReset()
  // A narrow screen: the list alone.
  mockMedia({})
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function () {
    this.open = false
    this.dispatchEvent(new Event('close'))
  }
})

test('a component comes before a page that fits as well', () => {
  const page = { name: 'wasp-preset-magnetic', title: 'Magnetic Button preset', description: 'Leans towards the mouse', category: 'wasp' as const }
  const component = { name: 'magnetic-button', title: 'Magnetic Button', description: 'Leans towards the mouse', category: 'buttons' as const, live: true }
  expect(searchCatalog('magnetic button', [page, component]).map(({ name }) => name)).toEqual(['magnetic-button', 'wasp-preset-magnetic'])
})

test('an empty query returns everything', () => {
  expect(searchCatalog('  ', catalog)).toHaveLength(catalog.length)
})

test('matches title, description and category without case, titles first', () => {
  expect(searchCatalog('AURORA', [...items].reverse()).map((item) => item.name)).toEqual(['aurora', 'dock'])
  expect(searchCatalog('navigation', [...items]).map((item) => item.name)).toEqual(['dock'])
  expect(searchCatalog('zzz', [...items])).toEqual([])
})

test.each([{ ctrlKey: true }, { metaKey: true }])('%o + K opens the search', (modifier) => {
  render(<SearchDialog items={[...items]} />)
  fireEvent.keyDown(window, { key: 'k', ...modifier })
  expect(screen.getByRole('dialog')).toHaveAttribute('open')
})

test('arrows choose and Enter navigates', async () => {
  render(<SearchDialog items={[...items]} />)
  await userEvent.click(screen.getByRole('button', { name: /search/i }))
  const input = screen.getByRole('combobox')
  await userEvent.type(input, '{ArrowDown}{Enter}')
  expect(push).toHaveBeenCalledWith('/components/dock')
})

test('says when nothing matches and Enter then does nothing', async () => {
  render(<SearchDialog items={[...items]} />)
  await userEvent.click(screen.getByRole('button', { name: /search/i }))
  await userEvent.type(screen.getByRole('combobox'), 'zzz{Enter}')
  expect(screen.getByText('Nothing matches that.')).toBeInTheDocument()
  expect(push).not.toHaveBeenCalled()
})

test('Enter goes by what is in the box, even before the list has caught up', async () => {
  render(<SearchDialog items={[...items]} />)
  await userEvent.click(screen.getByRole('button', { name: /search/i }))
  const input = screen.getByRole('combobox') as HTMLInputElement
  input.value = 'dock' // typed, but not yet rendered, as during page load
  fireEvent.keyDown(input, { key: 'Enter' })
  expect(push).toHaveBeenCalledWith('/components/dock')
})

test('the shortcut is shown with the command symbol and announced for both keyboards', () => {
  render(<SearchDialog items={[...items]} />)
  const button = screen.getByRole('button', { name: /search/i })
  expect(button).toHaveAttribute('aria-keyshortcuts', 'Meta+K Control+K')
  const key = button.querySelector('kbd')!
  expect(key.querySelector('svg')).not.toBeNull()
  expect(key).toHaveTextContent(/^K$/)
})

test('results are grouped under headings, and arrows follow what is on screen', async () => {
  const mixed = [
    { name: 'install', title: 'Installation', description: 'Add one', category: 'start', href: '/docs/installation' },
    ...items,
    { name: 'aurora-2', title: 'Aurora Two', description: '', category: 'backgrounds' },
  ] as const
  render(<SearchDialog items={[...mixed]} />)
  await userEvent.click(screen.getByRole('button', { name: /search/i }))
  expect(screen.getAllByRole('group').map((group) => group.getAttribute('aria-label'))).toEqual(['Docs', 'Backgrounds', 'Navigation'])
  expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(['Installation↵', 'Aurora', 'Aurora Two', 'Glass Dock'])
  await userEvent.type(screen.getByRole('combobox'), '{ArrowDown}{ArrowDown}{Enter}')
  expect(push).toHaveBeenCalledWith('/backgrounds/aurora-2')
})

test('a guide page opens at its own address', async () => {
  render(<SearchDialog items={[{ name: 'install', title: 'Installation', description: '', category: 'start', href: '/docs/installation' }]} />)
  await userEvent.click(screen.getByRole('button', { name: /search/i }))
  await userEvent.type(screen.getByRole('combobox'), '{Enter}')
  expect(push).toHaveBeenCalledWith('/docs/installation')
})

test('a typing slip is forgiven, every word has to fit, and tags count', () => {
  const tagged = [
    { name: 'a', title: 'Tilt Card', description: '', category: 'three-d', tags: ['hover', 'perspective'] },
    { name: 'b', title: 'Marquee', description: '', category: 'text', tags: ['ticker'] },
  ] as const
  const names = (query: string) => searchCatalog(query, tagged).map((item) => item.name)
  expect(names('marqeue')).toEqual(['b'])
  expect(names('hovr')).toEqual(['a'])
  expect(names('hover card')).toEqual(['a'])
  expect(names('hover marquee')).toEqual([])
  expect(names('?')).toEqual([])
})

test('the full list is fetched once, when the box is first wanted', async () => {
  const fetched = vi.fn(async () => Response.json([{ name: 'late', title: 'Late Arrival', description: '', category: 'text', href: '/components/late' }]))
  vi.stubGlobal('fetch', fetched)
  render(<SearchDialog items={[...items]} source="/search.json" />)
  expect(fetched).not.toHaveBeenCalled()
  fireEvent.keyDown(window, { key: 'k', ctrlKey: true })
  expect(await screen.findByText('Late Arrival')).toBeInTheDocument()
  fireEvent.keyDown(window, { key: 'k', ctrlKey: true })
  expect(fetched).toHaveBeenCalledTimes(1)
})

test('Enter pressed before the list has arrived goes there once it has', async () => {
  let arrive: (response: Response) => void = () => {}
  vi.stubGlobal('fetch', () => new Promise<Response>((done) => (arrive = done)))
  render(<SearchDialog items={[...items]} source="/search.json" />)
  await userEvent.click(screen.getByRole('button', { name: /search/i }))
  await userEvent.type(screen.getByRole('combobox'), 'late arrival{Enter}')
  expect(push).not.toHaveBeenCalled()
  arrive(Response.json([{ name: 'late', title: 'Late Arrival', description: '', category: 'text', href: '/components/late' }]))
  await vi.waitFor(() => expect(push).toHaveBeenCalledExactlyOnceWith('/components/late'))
})

test('with nothing typed it is a menu: what runs comes first, a few of each kind, and no sections of guides', async () => {
  const many = Array.from({ length: 9 }, (_, index) => ({ name: `b${index}`, title: `Button ${index}`, description: '', category: 'buttons' as const, live: true }))
  const guide = { name: 'docs-faq', title: 'Questions', description: '', category: 'start' as const, href: '/docs/faq' }
  render(<SearchDialog items={[guide, { ...guide, name: 'docs-faq#free', title: 'Is it free?', href: '/docs/faq#free' }, ...many]} />)
  await userEvent.click(screen.getByRole('button', { name: /search/i }))
  expect(screen.getAllByRole('option').map((option) => option.textContent?.replace('↵', ''))).toEqual(['Button 0', 'Button 1', 'Button 2', 'Button 3', 'Questions'])
  await userEvent.type(screen.getByRole('combobox'), 'free')
  expect(screen.getByText('Is it free?')).toBeInTheDocument()
})
