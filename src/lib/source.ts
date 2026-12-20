import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { catalog, sharedItems } from '@/catalog/index'
import type { RegistryFile, SharedItem } from '@/catalog/types'

// Only used while pre-rendering, so the files are read at build time.
export function readSource(path: string): Promise<string> {
  return readFile(join(/* turbopackIgnore: true */ process.cwd(), path), 'utf8')
}

function destination(file: RegistryFile) {
  if (file.target) return file.target.replace(/^@(lib|hooks)\//, '$1/')
  return file.path.replace(/^registry\/ui\//, 'components/ui/').replace(/^registry\/blocks\//, 'components/')
}

/** Everything someone needs to copy by hand: the component, its shared files and npm packages. */
export async function manualInstall(item: SharedItem) {
  const items: SharedItem[] = []
  let needsUtils = false
  const visit = (current: SharedItem) => {
    if (items.includes(current)) return
    items.push(current)
    for (const name of current.registryDependencies) {
      if (name === 'utils') needsUtils = true
      const shared = [...sharedItems, ...catalog].find((candidate) => candidate.name === name)
      if (shared) visit(shared)
    }
  }
  visit(item)

  const files = await Promise.all(
    items.flatMap((entry) => entry.files).map(async (file) => ({
      destination: destination(file),
      source: await readSource(file.path),
    })),
  )
  const rules = items.flatMap((entry) => Object.entries(entry.css ?? {}))
  if (rules.length) {
    const block = ([selector, steps]: (typeof rules)[number]) =>
      `${selector} {\n${Object.entries(steps)
        .map(([step, declarations]) => `  ${step} {\n${Object.entries(declarations).map(([p, v]) => `    ${p}: ${v};\n`).join('')}  }\n`)
        .join('')}}\n`
    files.push({ destination: 'your-stylesheet.css', source: rules.map(block).join('\n') })
  }
  const packages = new Set(items.flatMap((entry) => entry.dependencies))
  if (needsUtils) {
    files.push({ destination: 'lib/utils.ts', source: await readSource('src/lib/utils.ts') })
    packages.add('clsx').add('tailwind-merge')
  }
  return { files, packages: [...packages].sort() }
}
