import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { introScript } from '@/lib/intro'

const walk = (folder: string): string[] => readdirSync(folder).flatMap((name) => (name === 'node_modules' || name === 'dist' ? [] : statSync(join(folder, name)).isDirectory() ? walk(join(folder, name)) : [join(folder, name)]))
const code = ['src', 'registry', 'catalog', 'catalog-blocks', 'content', 'packages'].flatMap(walk)
const css = readFileSync('src/app/globals.css', 'utf8')

test('no SVG attribute asks for a sum, which Safari refuses', () => {
  const found = code.filter((file) => file.endsWith('.tsx') && /\s(x|y|cx|cy|r|rx|ry|x1|x2|y1|y2|width|height)=(\{[`'"]|")calc\(/.test(readFileSync(file, 'utf8')))
  expect(found).toEqual([])
})

test('our repository is not named in anything that is published', () => {
  expect(code.filter((file) => /wefikofficial|GeniousSonu|GITHUB_REPO/i.test(readFileSync(file, 'utf8')))).toEqual([])
})

test('the intro is small, brief and touches only the logo', () => {
  const rules = css.slice(css.indexOf('/* The logo puts itself together'), css.indexOf('/* The next page is taking its time'))
  expect(rules).toContain('prefers-reduced-motion: no-preference')
  expect(introScript.length + rules.length).toBeLessThan(2048)
  for (const [, property] of rules.matchAll(/^\s{4}([\w-]+):/gm)) expect(['overflow', 'transform-origin', 'animation', 'transform', 'opacity']).toContain(property)
  // The last layer starts at 160 ms and falls for 360; the logo has settled at 600.
  expect([...rules.matchAll(/animation: [\w-]+ ([\d.]+)s/g)].map(([, seconds]) => Number(seconds))).toEqual([0.6, 0.36])
})
