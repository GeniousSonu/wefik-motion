// Adds catalog/<name> to the catalog index, the demo map and the list of dates. Usage: node scripts/register-component.mjs <name>...
import { readFileSync, writeFileSync } from 'node:fs'

for (const name of process.argv.slice(2)) {
  const variable = name.replace(/-([a-z0-9])/g, (_, letter) => letter.toUpperCase())
  if (!readFileSync(`catalog/${name}/meta.ts`, 'utf8').includes(`export const ${variable}:`)) throw new Error(`catalog/${name}/meta.ts has to export "${variable}" before it can be registered`)
  readFileSync(`catalog/${name}/demo.tsx`)
  const index = readFileSync('catalog/index.ts', 'utf8')
  if (index.includes(`./${name}/meta`)) continue
  writeFileSync(
    'catalog/index.ts',
    `import { ${variable} } from './${name}/meta'\n` + index.replace(/(export const catalog: ComponentMeta\[\] = \[[^\]]*?)\]/, `$1, ${variable}]`),
  )
  const demos = readFileSync('catalog/demos.ts', 'utf8')
  writeFileSync('catalog/demos.ts', demos.replace(/\n\}\n?$/, `\n  '${name}': load(() => import('./${name}/demo')),\n}\n`))
  const dates = readFileSync('catalog/added-on.ts', 'utf8')
  if (!dates.includes(`'${name}':`)) writeFileSync('catalog/added-on.ts', dates.replace(/\n\}\n?$/, `\n  '${name}': '${new Date().toISOString().slice(0, 10)}',\n}\n`))
}
