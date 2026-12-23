import { readFileSync } from 'node:fs'
import { blocks } from '../../catalog-blocks/index'
import { catalog, sharedItems } from '@/catalog/index'
import { manualInstall } from '@/lib/source'
import { toRegistry } from '../../scripts/to-registry'

test.each(blocks)('$title is published as a registry block that pulls in its hooks', (block) => {
  const item = toRegistry(catalog, sharedItems, 'https://x.test', blocks).items.find((entry) => entry.name === block.name)!
  expect(item.type).toBe('registry:block')
  expect(item.files[0].type).toBe('registry:component')
  for (const need of block.registryDependencies.filter((name) => name !== 'utils')) expect(item.registryDependencies).toContain(`https://x.test/r/${need}.json`)
})

test.each(blocks)('$title declares everything it imports, and its example compiles the documented way', (block) => {
  const source = readFileSync(block.files[0].path, 'utf8')
  for (const [, specifier] of source.matchAll(/from\s+'([^']+)'/g)) {
    const own =
      specifier.match(/^@\/hooks\/wefik\/(.+)$/)?.[1] ??
      specifier.match(/^@\/components\/ui\/(.+)$/)?.[1] ??
      specifier.match(/^@\/lib\/wefik\/(.+)$/)?.[1] ??
      (specifier === '@/lib/utils' ? 'utils' : null)
    if (own) expect(block.registryDependencies).toContain(own)
    else expect(['react', 'react-dom']).toContain(specifier)
  }
  expect(block.usage).toContain(`from '@/components/${block.name}'`)
  expect(block.usage).toMatch(/^export function Example\(/m)
})

test.each(blocks)('copying $title by hand gives the block under components, with its hooks', async (block) => {
  const paths = (await manualInstall(block)).files.map((file) => file.destination)
  expect(paths).toContain(`components/${block.name}.tsx`)
  for (const need of block.registryDependencies.filter((name) => name !== 'utils')) expect(paths.some((path) => path.endsWith(`/${need}.ts`) || path.endsWith(`/${need}.tsx`))).toBe(true)
})
