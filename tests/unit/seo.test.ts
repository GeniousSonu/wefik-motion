import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { catalog } from '@/catalog/index'
import robots from '@/app/robots'
import sitemap from '@/app/sitemap'
import { categories, indexPages, pages } from '@/lib/pages'
import { categoryCopy, jsonLd, pageMetadata } from '@/lib/seo'
import { factsOf } from '@/lib/tech'
import { blocks } from '../../catalog-blocks/index'

const all = [...catalog, ...blocks]
const words = (text: string) => text.split(/\s+/).length

test('every page is in the sitemap once, and previews are not', () => {
  const urls = sitemap().map((entry) => entry.url)
  expect(new Set(urls).size).toBe(urls.length)
  expect(urls).toHaveLength(1 + indexPages.length + pages.length)
  expect(urls.join()).not.toContain('/preview/')
  expect(JSON.stringify(robots())).toContain('/sitemap.xml')
})

test('no two pages share an address, a title within their kind, or a description', () => {
  for (const key of ['href', 'description'] as const) {
    const values = pages.map((page) => page[key])
    expect(values.filter((value, index) => values.indexOf(value) !== index)).toEqual([])
  }
  const titles = pages.map((page) => `${page.category} ${page.title}`)
  expect(titles.filter((value, index) => titles.indexOf(value) !== index)).toEqual([])
})

describe.each(all)('$name', (item) => {
  test('has words of its own: tags, when to use it and how it works', () => {
    expect(item.tags?.length).toBeGreaterThanOrEqual(3)
    for (const text of [item.about?.use, item.about?.how]) {
      expect(words(text ?? '')).toBeGreaterThanOrEqual(30)
      expect(all.filter((other) => other.about?.use === text || other.about?.how === text)).toHaveLength(1)
    }
  })
})

test('a page says who it is and where it lives', () => {
  const meta = pageMetadata({ title: 'Tilt Card', description: 'Leans.', path: '/components/tilt-card', picture: 'tilt-card' })
  expect(meta.alternates?.canonical).toBe('/components/tilt-card')
  expect(meta.openGraph).toMatchObject({ title: 'Tilt Card · Wefik Motion', url: '/components/tilt-card' })
  expect(JSON.stringify(meta.twitter)).toContain('/og/tilt-card')
})

test('structured data cannot close its own script tag', () => {
  expect(jsonLd({ name: '</script><b>' }).__html).not.toContain('</script>')
})

test('every category that is shown has a title and a description', () => {
  for (const category of categories) expect(words(categoryCopy[category].text)).toBeGreaterThan(12)
})

test('what a component is made with is read from its source', () => {
  const tech = (name: string) => factsOf(catalog.find((item) => item.name === name)!).tech
  expect(tech('caustics')).toContain('WebGL')
  // Its source uses the other kind of quotes.
  expect(tech('string-planet')).toContain('WebGL')
  expect(tech('magnetic-button')).toEqual(['Motion'])
  expect(tech('sheen-button')).toEqual(['CSS'])
})

test('everything that opens a WebGL context gives it back', () => {
  // Browsers keep about 16 a page and drop the oldest, which may be one that is on screen.
  const files = ['ui', 'blocks', 'hooks'].flatMap((folder) => readdirSync(`registry/${folder}`).map((name) => `registry/${folder}/${name}`))
  const open = files.filter((file) => /getContext\(\s*['"]webgl/.test(readFileSync(file, 'utf8')))
  expect(open.length).toBeGreaterThan(5)
  expect(open.filter((file) => !readFileSync(file, 'utf8').includes('.loseContext()'))).toEqual([])
})

/** Follows imports from every client component, the way a bundler does. */
function clientFiles() {
  const roots = ['CodeView', 'Browser', 'SearchDialog', 'Playground', 'ManualInstall', 'NavLinks', 'Sidebar'].map((name) => `src/components/docs/${name}.tsx`).concat(['Hero', 'Grid', 'LiveDemo', 'Showcase'].map((name) => `src/components/home/${name}.tsx`))
  const seen = new Map<string, string>()
  const visit = (file: string) => {
    if (seen.has(file)) return
    const source = readFileSync(file, 'utf8')
    seen.set(file, source)
    for (const [, specifier] of source.matchAll(/^import (?!type )[^;]*?from '([^']+)'/gm)) {
      const base = specifier.startsWith('.') ? join(dirname(file), specifier) : specifier.startsWith('@/catalog/') ? specifier.slice(2) : specifier.startsWith('@/') ? `src/${specifier.slice(2)}` : null
      const found = base && [`${base}.ts`, `${base}.tsx`].find(existsSync)
      if (found) visit(relative('.', found))
    }
  }
  roots.forEach(visit)
  return seen
}

test('the browser is never sent the TypeScript compiler or the whole catalogue', () => {
  const files = clientFiles()
  expect(files.size).toBeGreaterThan(20)
  expect([...files].filter(([, source]) => /from '(typescript|shiki)'/.test(source)).map(([file]) => file)).toEqual([])
  expect([...files.keys()]).not.toContain('catalog/index.ts')
})
