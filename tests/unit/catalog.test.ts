import { existsSync, readFileSync } from 'node:fs'
import { catalog, sharedItems } from '@/catalog/index'

const all = [...catalog, ...sharedItems]
const names = new Set(all.map((item) => item.name))

/** Maps an import specifier to the registry dependency or npm package it needs. */
function requirement(specifier: string) {
  const own = specifier.match(/^@\/(?:hooks\/wefik|lib\/wefik|components\/ui)\/(.+)$/)
  if (own) return { registry: own[1] }
  if (specifier === '@/lib/utils') return { registry: 'utils' }
  if (specifier === 'react' || specifier === 'react-dom') return {}
  const parts = specifier.split('/')
  return { npm: specifier.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0] }
}

test('names are unique and kebab-case', () => {
  expect(names.size).toBe(all.length)
  for (const name of names) expect(name).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
})

describe.each(all)('$name', (item) => {
  test('files exist, and shared files install under a wefik folder', () => {
    for (const file of item.files) {
      expect(existsSync(file.path), file.path).toBe(true)
      if (file.path.startsWith('registry/lib/')) {
        expect(file.target).toBe(`@lib/wefik/${file.path.split('/').pop()}`)
      }
      if (file.path.startsWith('registry/hooks/')) {
        expect(file.target).toBe(`@hooks/wefik/${file.path.split('/').pop()}`)
      }
    }
  })

  test('declares everything its source imports', () => {
    for (const file of item.files) {
      const source = readFileSync(file.path, 'utf8')
      for (const [, specifier] of source.matchAll(/from\s+'([^']+)'/g)) {
        const need = requirement(specifier)
        if (need.registry) expect(item.registryDependencies).toContain(need.registry)
        if (need.npm) expect(item.dependencies).toContain(need.npm)
      }
    }
  })

  test('only depends on known items', () => {
    for (const dependency of item.registryDependencies) {
      expect(dependency === 'utils' || names.has(dependency), dependency).toBe(true)
    }
  })
})

describe.each(catalog)('$name docs', (item) => {
  test('controls refer to documented props and related items exist', () => {
    const props = item.props.map((prop) => prop.name)
    for (const control of item.controls.filter((c) => !c.demoOnly)) expect(props).toContain(control.prop)
    for (const related of item.related) expect(catalog.map((c) => c.name)).toContain(related)
  })
})

describe.each(catalog)('$name usage and controls', (item) => {
  test('the usage example exports a component named Example, which the install test imports', () => {
    expect(item.usage).toMatch(/^export function Example\(/m)
  })

  test('a usage example with handlers or hooks is marked as a client component', () => {
    if (/\son[A-Z]\w*=|\buse[A-Z]\w*\(/.test(item.usage)) expect(item.usage.startsWith("'use client'\n")).toBe(true)
  })

  test('control defaults match the documented prop defaults', () => {
    for (const control of item.controls) {
      const documented = item.props.find((prop) => prop.name === control.prop)?.default
      if (documented !== undefined) expect(String(control.default)).toBe(documented.replace(/^'|'$/g, ''))
    }
  })
})
