import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CodeBlock } from '@/components/docs/CodeBlock'
import { CodeView } from '@/components/docs/CodeView'

// Shiki needs a real browser or Node runtime; the browser tests cover the actual highlighting.
vi.mock('shiki', () => ({ codeToHtml: async (code: string, options: { lang: string }) => `<pre data-lang="${options.lang}">${code}</pre>` }))

const props = { title: 'Example.tsx', ts: { code: 'const a: number = 1', html: '<pre>TS-HTML</pre>' }, js: { code: 'const a = 1', html: '<pre>JS-HTML</pre>' } }

beforeEach(() => localStorage.clear())

test('TypeScript shows first, and JavaScript swaps the code and the file name', async () => {
  render(<CodeView {...props} />)
  expect(screen.getByText('TS-HTML')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'TS' })).toHaveAttribute('aria-pressed', 'true')
  await userEvent.click(screen.getByRole('button', { name: 'JS' }))
  expect(screen.getByText('JS-HTML')).toBeInTheDocument()
  expect(screen.queryByText('TS-HTML')).toBeNull()
  expect(screen.getByText('Example.jsx')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'JS' })).toHaveAttribute('aria-pressed', 'true')
})

test('copy takes whichever version is showing', async () => {
  const user = userEvent.setup()
  const write = vi.spyOn(navigator.clipboard, 'writeText')
  render(<CodeView {...props} />)
  await user.click(screen.getByRole('button', { name: 'Copy Example.tsx' }))
  expect(write).toHaveBeenLastCalledWith('const a: number = 1')
  await user.click(screen.getByRole('button', { name: 'JS' }))
  await user.click(screen.getByRole('button', { name: 'Copy Example.jsx' }))
  expect(write).toHaveBeenLastCalledWith('const a = 1')
})

test('the choice is remembered and applies to every block on the page', async () => {
  const first = render(
    <>
      <CodeView {...props} />
      <CodeView {...props} title="Other.tsx" />
    </>,
  )
  await userEvent.click(within(first.container.querySelectorAll('figure')[0] as HTMLElement).getByRole('button', { name: 'JS' }))
  expect(screen.getAllByText('JS-HTML')).toHaveLength(2)
  expect(localStorage.getItem('wefik-language')).toBe('js')
  first.unmount()
  render(<CodeView {...props} />)
  expect(await screen.findByText('JS-HTML')).toBeInTheDocument()
})

test('a terminal block has no switch', async () => {
  render(await CodeBlock({ title: 'Terminal', code: 'npm install motion' }))
  expect(screen.queryByRole('button', { name: 'JS' })).toBeNull()
  expect(screen.getByRole('button', { name: 'Copy Terminal' })).toBeInTheDocument()
})

test('a TypeScript file block gets the switch, with both versions highlighted', async () => {
  render(await CodeBlock({ title: 'Example.tsx', code: 'const a: number = 1' }))
  expect(screen.getByRole('button', { name: 'TS' })).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'JS' }))
  expect(document.body.textContent).toContain('const a = 1')
  expect(document.body.textContent).not.toContain('number')
  expect(document.querySelector('pre')).toHaveAttribute('data-lang', 'jsx')
})
