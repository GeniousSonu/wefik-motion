import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { catalog } from '@/catalog/index'
import { demos } from '@/catalog/demos'
import { CopyButton } from '@/components/docs/CopyButton'
import { InstallCommand } from '@/components/docs/InstallCommand'
import { installCommand } from '@/lib/install-command'
import { manualInstall, readSource } from '@/lib/source'

test.each([
  ['npm', 'npx shadcn@latest add https://a.test/r/x.json'],
  ['pnpm', 'pnpm dlx shadcn@latest add https://a.test/r/x.json'],
  ['yarn', 'yarn dlx shadcn@latest add https://a.test/r/x.json'],
  ['bun', 'bunx --bun shadcn@latest add https://a.test/r/x.json'],
] as const)('%s install command', (manager, expected) => {
  expect(installCommand('x', manager, 'https://a.test')).toBe(expected)
})

test('switching package manager changes the command shown', async () => {
  render(<InstallCommand name="x" base="https://a.test" />)
  await userEvent.click(screen.getByRole('button', { name: 'pnpm' }))
  expect(screen.getByText('pnpm dlx shadcn@latest add https://a.test/r/x.json')).toBeInTheDocument()
})

test('copy writes the exact text and announces it', async () => {
  const user = userEvent.setup()
  render(<CopyButton text={'a\n  b'} label="Copy code" />)
  await user.click(screen.getByRole('button', { name: 'Copy code' }))
  expect(await navigator.clipboard.readText()).toBe('a\n  b')
  expect(screen.getByRole('status')).toHaveTextContent('Copied')
})

test('copy reports failure when the clipboard rejects', async () => {
  const user = userEvent.setup()
  render(<CopyButton text="a" label="Copy code" />)
  vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'))
  await user.click(screen.getByRole('button', { name: 'Copy code' }))
  expect(screen.getByRole('status')).toHaveTextContent('Copy failed')
})

test('source is read from the repository', async () => {
  expect(await readSource('registry/ui/magnetic-button.tsx')).toContain('export function MagneticButton')
})

test('manual install lists every file and package, including shared ones', async () => {
  const { files, packages } = await manualInstall(catalog[0])
  expect(files.map((file) => file.destination).sort()).toEqual([
    'components/ui/magnetic-button.tsx',
    'hooks/wefik/use-fine-pointer.ts',
    'hooks/wefik/use-media-query.ts',
    'hooks/wefik/use-motion-safe.ts',
    'lib/utils.ts',
    'lib/wefik/springs.ts',
  ])
  expect(packages).toEqual(['clsx', 'motion', 'tailwind-merge'])
})

test('every catalog entry has a demo', () => {
  for (const item of catalog) expect(demos[item.name]).toBeDefined()
})

test('manual install includes the CSS a component needs', async () => {
  const needy = { ...catalog[0], css: { '@keyframes wefik-spin': { to: { transform: 'rotate(1turn)' } } } }
  const { files } = await manualInstall(needy)
  expect(files.find((file) => file.destination.endsWith('.css'))?.source).toContain('@keyframes wefik-spin')
})

test('names from the code are shown as code, without their backticks', async () => {
  const { Words } = await import('@/components/docs/Words')
  const { container } = render(<Words>{'Uses `pageTransition`, once.'}</Words>)
  expect(container).toHaveTextContent('Uses pageTransition, once.')
  expect(container.querySelector('code')).toHaveTextContent('pageTransition')
})

test('every backtick in the catalog has its partner, and descriptions have none', async () => {
  const { catalog } = await import('@/catalog/index')
  const { blocks } = await import('../../catalog-blocks/index')
  // Descriptions also go to search engines and link previews, which show them as they are.
  for (const item of [...catalog, ...blocks]) expect(item.description, item.name).not.toContain('`')
  for (const item of [...catalog, ...blocks]) for (const text of [item.about?.use, item.about?.how]) expect((text ?? '').split('`').length % 2, `${item.name}: ${text}`).toBe(1)
})
