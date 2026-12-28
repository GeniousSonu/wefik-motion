import { render, screen, waitFor } from '@testing-library/react'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'
import type { Tokens } from 'marked'
import ts from 'typescript'
import { catalog } from '@/catalog/index'
import { guides } from '@/catalog/navigation'
import { examples } from '@/docs/examples'
import { asMarkdown, parseGuide, readGuide } from '@/lib/docs'
import { forManager } from '@/lib/install-command'
import { indexPages, pages } from '@/lib/pages'
import { onNpm } from '@/lib/wasp-package'
import * as core from '@/lib/wefik/wasp'
import { initWasp } from '@/lib/wefik/wasp-presets'
import { smoothScroll } from '@/lib/wefik/wasp-scroll'
import { fromCopied } from '@/wasp-tools/files'
import { api } from '@/wasp-tools/reference'
import { validate } from '@/wasp-tools/check'
import { mockMedia } from '../helpers/match-media'
import { mockObserver } from '../helpers/observer'

// Vue is only here for the package's own binding, so its compiler is borrowed from there.
const compiler = createRequire(resolve('packages/wasp/package.json'))('vue/compiler-sfc')
const folder = 'src/docs/examples'
const files = readdirSync(folder)
const all = guides.map(([slug]) => readGuide(slug))
const source = all.map(({ slug }) => readFileSync(`content/docs/${slug}.md`, 'utf8')).join('\n')
const blocks = all.flatMap(({ slug, markdown }) => parseGuide(markdown).tokens.filter((token) => token.type === 'code').map((token) => ({ slug, info: String((token as Tokens.Code).lang ?? ''), code: String((token as Tokens.Code).text) })))

beforeEach(() => {
  // jsdom draws nothing, so a path has no length there.
  Object.assign(SVGElement.prototype, { getTotalLength: () => 100 })
  mockMedia({ '(prefers-reduced-motion: reduce)': true })
  mockObserver()
})

test('every guide has a page of words and a day it was gone over', () => {
  for (const { slug, updated, markdown } of all) {
    expect(Number.isNaN(Date.parse(updated)), slug).toBe(false)
    expect(markdown.length, slug).toBeGreaterThan(400)
    // Nothing is left standing in for something else.
    expect(markdown, slug).not.toMatch(/^::|%[A-Z]+%/m)
  }
  const written = (readdirSync('content/docs', { recursive: true }) as string[]).filter((name) => name.endsWith('.md')).map((name) => name.replaceAll('\\', '/').slice(0, -3))
  expect(written.sort()).toEqual(guides.map(([slug]) => slug).sort())
})

test('guides open with what is built and its live result', () => {
  const facts = ['browser-support', 'troubleshooting', 'faq', 'changelog', 'request-a-component', 'wasp/reference']
  for (const { slug, markdown } of all.filter((guide) => !facts.includes(guide.slug))) {
    const [first] = parseGuide(markdown).tokens.filter((token) => token.type === 'code' || token.type === 'heading')
    expect(String('lang' in first && first.lang), slug).toMatch(/ live="/)
  }
})

test.each(Object.keys(examples))('the example "%s" runs', async (name) => {
  const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
  const { default: Example } = await import(`../../src/docs/examples/${name}.tsx`)
  const { container, unmount } = render(<Example />)
  expect(container.firstElementChild).toBeTruthy()
  expect(validate(fromCopied(readFileSync(`${folder}/${name}.tsx`, 'utf8'))).filter(({ level }) => level === 'error')).toEqual([])
  unmount()
  expect(errors.mock.calls.map(([message]) => String(message))).toEqual([])
  errors.mockRestore()
})

test('every example file is on a page, and every page example is a file', () => {
  for (const file of files.filter((name) => name !== 'index.ts')) {
    const name = file.replace(/\.(tsx|html|gsap\.js)$/, '')
    expect(source, file).toMatch(new RegExp(`^::(example|code|html|migrate) ${name.replaceAll('.', '\\.')}( as |$)`, 'm'))
  }
  // Script is only ever shown from a file that is tested. The reference is made from the engine itself.
  for (const { slug, info } of blocks.filter((block) => /^(tsx|vue)\b/.test(block.info))) expect(readFileSync(`content/docs/${slug}.md`, 'utf8'), info).toMatch(/^::/m)
  expect(source).not.toMatch(/^```(tsx?|jsx?|vue|html)\b/m)
})

test('examples written without React run too', () => {
  for (const name of ['hero', 'smooth']) {
    const { code } = blocks.filter((block) => block.info.includes('after.js'))[name === 'hero' ? 0 : 1]
    expect(code).not.toMatch(/gsap|Lenis/)
    expect(validate(fromCopied(code)).filter(({ level }) => level === 'error')).toEqual([])
    document.body.innerHTML = '<p class="title"></p><p class="photo"></p><p class="card"></p><p id="prices"></p>'
    vi.stubGlobal('scrollTo', () => {})
    const script = ts.transpile(code).replace(/^import .*$/gm, '')
    expect(() => new Function('animate', 'timeline', 'smoothScroll', script)(core.animate, core.timeline, smoothScroll)).not.toThrow()
  }
  for (const file of files.filter((name) => name.endsWith('.html'))) {
    const page = new DOMParser().parseFromString(readFileSync(`${folder}/${file}`, 'utf8'), 'text/html')
    document.body.innerHTML = page.body.innerHTML
    const unknown = vi.fn()
    initWasp({ onUnknown: unknown }).stop()
    expect(unknown).not.toHaveBeenCalled()
  }
  for (const [file, uses] of [['Bread', 'onMounted'], ['Loaves', 'nextTick']]) {
    const vue = compiler.parse(readFileSync(`${folder}/${file}.vue`, 'utf8'))
    expect(vue.errors).toEqual([])
    expect(compiler.compileScript(vue.descriptor, { id: file, inlineTemplate: true }).content).toContain(uses)
  }
  const config = ts.transpileModule(readFileSync(`${folder}/vite.config.ts.txt`, 'utf8'), { reportDiagnostics: true })
  expect(config.diagnostics).toEqual([])
})

test('every block of code says which file it is, and data in it is valid', () => {
  for (const { slug, info, code } of blocks) {
    if (/^bash$/.test(info)) continue
    expect(info, slug).toMatch(/^\w+ title="[^"]+"/)
    if (info.startsWith('json')) expect(() => JSON.parse(code), slug).not.toThrow()
  }
})

test('commands name things that exist, and no package that cannot be installed', () => {
  const names = new Set([...catalog.map((item) => item.name), ...readdirSync('registry/lib').map((file) => file.replace(/\.ts$/, '')), ...readdirSync('registry/hooks').map((file) => file.replace(/\.ts$/, ''))])
  for (const { slug, code } of blocks.filter((block) => block.info === 'bash')) {
    for (const [, name] of code.matchAll(/(?:\/r\/|@wefik-motion\/)([\w-]+?)(?:\.json|\s|$)/g)) expect(names, `${slug}: ${code}`).toContain(name)
  }
  if (!onNpm) for (const { slug, markdown } of all.filter((guide) => guide.slug !== 'changelog')) expect(markdown, slug).not.toContain('@wefik/wasp')
})

test('links in the guides lead somewhere', () => {
  const anchors = new Map(all.map(({ slug, markdown }) => [`/docs/${slug}`, parseGuide(markdown).headings.map(({ id }) => id)]))
  const known = new Set([...pages, ...indexPages].map((page) => page.href).concat('/llms.txt'))
  for (const { slug, markdown } of all)
    for (const [, href] of markdown.matchAll(/\]\((\/[^)\s]*)\)/g)) {
      const [path, id] = href.split('#')
      expect(known, `${slug}: ${href}`).toContain(path)
      if (id && anchors.has(path)) expect(anchors.get(path), `${slug}: ${href}`).toContain(id)
    }
})

test('messages quoted from WASP are the ones it gives', () => {
  const engine = readdirSync('registry/lib').filter((file) => file.startsWith('wasp')).map((file) => readFileSync(join('registry/lib', file), 'utf8')).join('\n')
  const quoted = [...readFileSync('content/docs/troubleshooting.md', 'utf8').matchAll(/^### (WASP.*)$/gm)].map(([, text]) => text)
  expect(quoted.length).toBeGreaterThan(3)
  for (const text of quoted) expect(engine).toContain(text.split('"')[0])
})

test('the reference has every function people are meant to use, and every option of the engine', () => {
  const { markdown } = readGuide('wasp/reference')
  const headings = parseGuide(markdown).headings.map(({ text }) => text)
  for (const { name } of api.filter(({ from }) => !/\/(vue|svelte|inspector)$/.test(from))) for (const each of name.split(', ')) expect(headings).toContain(each)
  for (const [, option] of readFileSync('registry/lib/wasp-scroll.ts', 'utf8').match(/export interface ScrollOptions \{[\s\S]*?\n\}/)![0].matchAll(/^ {2}(\w+)\??:/gm)) expect(markdown).toContain(`\`${option}`)
  expect(markdown).not.toContain('unknown')
  // Every option says what it does.
  expect(markdown.match(/^\| `.*\|  \|$/gm)).toBeNull()
})

test('a page copied as Markdown is whole, and has none of our own marks', () => {
  const text = asMarkdown(readGuide('wasp/quick-start'))
  expect(text).toMatch(/^# WASP quick start\n/)
  expect(text).toContain('```tsx title="components/menu.tsx"\n')
  expect(text).toContain("enter('li', 'rise'")
})

test.each([
  ['npx shadcn@latest init -d', ['pnpm dlx shadcn@latest init -d', 'yarn dlx shadcn@latest init -d', 'bunx --bun shadcn@latest init -d']],
  ['npm install tailwindcss @tailwindcss/vite', ['pnpm add tailwindcss @tailwindcss/vite', 'yarn add tailwindcss @tailwindcss/vite', 'bun add tailwindcss @tailwindcss/vite']],
  ['npm install', ['pnpm install', 'yarn install', 'bun install']],
  ['npm run dev', ['pnpm dev', 'yarn dev', 'bun run dev']],
  ['npm create vite@latest my-app -- --template react-ts', ['pnpm create vite@latest my-app --template react-ts', 'yarn create vite my-app --template react-ts', 'bun create vite@latest my-app --template react-ts']],
])('%s, for the other package managers', (command, expected) => {
  expect((['pnpm', 'yarn', 'bun'] as const).map((manager) => forManager(command, manager))).toEqual(expected)
})

test('a live example can be played again', async () => {
  const { LiveExample } = await import('@/components/docs/guide/LiveExample')
  render(<LiveExample name="menu" />)
  await waitFor(() => expect(screen.getByText('Sourdough')).toBeInTheDocument())
  screen.getByRole('button', { name: 'Replay' }).click()
  await waitFor(() => expect(screen.getByText('Sourdough')).toBeInTheDocument())
  expect(existsSync('src/docs/examples/menu.tsx')).toBe(true)
})
