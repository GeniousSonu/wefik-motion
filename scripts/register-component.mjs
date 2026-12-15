// Adds catalog/<name> to the catalog index and the demo map. Usage: node scripts/register-component.mjs <name>...
import { readFileSync, writeFileSync } from 'node:fs'

for (const name of process.argv.slice(2)) {
  const variable = name.replace(/-([a-z0-9])/g, (_, letter) => letter.toUpperCase())
  const index = readFileSync('catalog/index.ts', 'utf8')
  if (index.includes(`./${name}/meta`)) continue
  writeFileSync(
    'catalog/index.ts',
    `import { ${variable} } from './${name}/meta'\n` + index.replace(/(export const catalog: ComponentMeta\[\] = \[[^\]]*?)\]/, `$1, ${variable}]`),
  )
  const demos = readFileSync('catalog/demos.ts', 'utf8')
  writeFileSync('catalog/demos.ts', demos.replace(/\n\}\n?$/, `\n  '${name}': load(() => import('./${name}/demo')),\n}\n`))
}
