import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { catalog, sharedItems } from '@/catalog/index'
import type { SharedItem } from '@/catalog/types'
import type { Tech } from './tech-names'

const byName = new Map([...sharedItems, ...catalog].map((item) => [item.name, item as SharedItem]))
const read = (path: string) => readFileSync(join(/* turbopackIgnore: true */ process.cwd(), path), 'utf8')

/** The item and everything of ours it installs with it. */
function closure(item: SharedItem, found = new Set<SharedItem>()): Set<SharedItem> {
  if (found.has(item)) return found
  found.add(item)
  for (const name of item.registryDependencies) {
    const next = byName.get(name)
    if (next) closure(next, found)
  }
  return found
}

export interface Facts {
  tech: Tech[]
  packages: string[]
  /** Kilobytes of source, compressed: the component and the shared files it brings. */
  size: number
}

const known = new Map<string, Facts>()

/** What a component is made with, read from its source so the page can never claim something the code does not do. Server only. */
export function factsOf(item: SharedItem): Facts {
  const before = known.get(item.name)
  if (before) return before
  const items = [...closure(item)]
  const source = items.flatMap((entry) => entry.files.map((file) => read(file.path))).join('\n')
  const packages = [...new Set(items.flatMap((entry) => entry.dependencies))].sort()
  const tech: Tech[] = []
  if (items.some((entry) => entry.name === 'wasp')) tech.push('WASP')
  if (/getContext\(\s*['"]webgl|@paper-design\/shaders/.test(source)) tech.push('WebGL')
  if (/getContext\(\s*['"]2d['"]/.test(source)) tech.push('Canvas')
  if (packages.includes('motion')) tech.push('Motion')
  if (!tech.length) tech.push('CSS')
  const facts = { tech, packages, size: Math.max(Math.round(gzipSync(source).length / 102.4) / 10, 0.1) }
  known.set(item.name, facts)
  return facts
}
