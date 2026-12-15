import { render, screen, within } from '@testing-library/react'
import { Header } from '@/components/docs/Header'
import { githubRepo } from '@/lib/github'

vi.mock('next/navigation', () => ({ usePathname: () => '/', useRouter: () => ({ push: vi.fn() }) }))

const fetched = vi.fn()
const answer = (stars: number) => fetched.mockResolvedValue({ ok: true, json: async () => ({ stargazers_count: stars }) })
beforeEach(() => {
  fetched.mockReset()
  vi.stubGlobal('fetch', fetched)
})
afterEach(() => vi.unstubAllGlobals())

test('without a repository name nothing is asked and nothing is shown', async () => {
  expect(await githubRepo(undefined)).toBeNull()
  expect(await githubRepo('not a repo')).toBeNull()
  expect(fetched).not.toHaveBeenCalled()
})

test.each([0, 1, 10])('%i stars are not shown', async (stars) => {
  answer(stars)
  expect(await githubRepo('owner/name')).toEqual({ url: 'https://github.com/owner/name', stars: null })
})

test.each([
  [11, '11'],
  [999, '999'],
  [1234, '1.2k'],
])('%i stars are shown as %s', async (stars, text) => {
  answer(stars)
  expect((await githubRepo('owner/name'))!.stars).toBe(text)
  expect(fetched).toHaveBeenCalledWith('https://api.github.com/repos/owner/name', expect.objectContaining({ next: { revalidate: 3600 } }))
})

test.each([
  () => fetched.mockResolvedValue({ ok: false, json: async () => ({}) }),
  () => fetched.mockRejectedValue(new Error('offline')),
])('a private, missing or unreachable repository keeps the link without a count', async (fail) => {
  fail()
  expect(await githubRepo('owner/name')).toEqual({ url: 'https://github.com/owner/name', stars: null })
})

test('the header links to the repository, with the count when there is one', () => {
  render(<Header github={{ url: 'https://github.com/owner/name', stars: '42' }} />)
  const link = within(screen.getByRole('navigation', { name: 'Main' })).getByRole('link', { name: 'GitHub repository, 42 stars' })
  expect(link).toHaveAttribute('href', 'https://github.com/owner/name')
  expect(link).toHaveTextContent('42')
})

test('with no count the button is just the GitHub mark', () => {
  render(<Header github={{ url: 'https://github.com/owner/name', stars: null }} />)
  expect(screen.getByRole('link', { name: 'GitHub repository' })).toHaveTextContent('')
})

test('theme and search share a box with a line between them', () => {
  render(<Header />)
  const theme = screen.getByRole('button', { name: 'Toggle colour theme' })
  const box = theme.closest('[data-tools]')!
  expect(box).toContainElement(screen.getByRole('button', { name: /search/i }))
  expect(box.querySelector('[data-divider]')).not.toBeNull()
  expect(screen.queryByRole('link', { name: 'Get started' })).toBeNull()
})
