// Builds the package from the same files the component registry hands out, so there is only one engine to look after.
import { build } from 'esbuild'
import { execFileSync } from 'node:child_process'
import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { gzipSync } from 'node:zlib'

const here = import.meta.dirname
const registry = join(here, '../../registry')
const work = join(here, '.build')
for (const folder of [work, join(here, 'dist')]) rmSync(folder, { recursive: true, force: true })
mkdirSync(work, { recursive: true })

/** '@/lib/wefik/wasp-scroll' becomes './wasp-scroll.js': plain ES modules, with nothing bundled, so unused parts can be left out. */
const local = (source, up = './') => source.replace(/'@\/(?:lib|hooks)\/wefik\/([\w-]+)'/g, `'${up}$1.js'`).replace(/(from |import\()'(\.\/[\w/-]+)'/g, "$1'$2.js'")
for (const file of readdirSync(join(registry, 'lib')).filter((name) => /^wasp(-\w+)?\.ts$/.test(name))) writeFileSync(join(work, file), local(readFileSync(join(registry, 'lib', file), 'utf8')))
writeFileSync(join(work, 'react.ts'), `${local(readFileSync(join(registry, 'hooks/use-wasp.ts'), 'utf8'))}\nexport { useFlow } from './react-flow.js'\n`)
writeFileSync(join(work, 'react-flow.ts'), local(readFileSync(join(registry, 'hooks/use-flow.ts'), 'utf8')))
for (const file of readdirSync(join(here, 'src'), { recursive: true }).filter((name) => name.endsWith('.ts'))) {
  mkdirSync(dirname(join(work, file)), { recursive: true })
  writeFileSync(join(work, file), local(readFileSync(join(here, 'src', file), 'utf8'), dirname(file) === '.' ? './' : '../'))
}

writeFileSync(
  join(work, 'tsconfig.json'),
  JSON.stringify({
    compilerOptions: { target: 'ES2022', module: 'NodeNext', moduleResolution: 'NodeNext', lib: ['dom', 'dom.iterable', 'es2022'], types: ['node'], strict: true, declaration: true, skipLibCheck: true, rootDir: '.', outDir: '../dist' },
    include: ['./**/*.ts'],
  }),
)
execFileSync(process.execPath, [join(here, 'node_modules/typescript/bin/tsc'), '-p', work], { stdio: 'inherit' })

const dist = (name) => join(here, 'dist', name)
const bundle = async (contents, options = {}) => (await build({ stdin: { contents, resolveDir: join(here, 'dist') }, bundle: true, minify: true, write: false, format: 'esm', target: 'es2022', ...options })).outputFiles[0].contents

// One file for pages without a build step: <script src="https://unpkg.com/@wefik/wasp/dist/wasp.min.js"></script> gives `wasp`.
writeFileSync(dist('wasp.min.js'), await bundle(`export * from './index.js'; export { presets } from './wasp-presets.js'; export * as gesture from './wasp-gesture.js'; export * as svg from './wasp-svg.js'; export * as text from './wasp-text.js'; export { pageTransition } from './wasp-page.js'; export { flow } from './wasp-flow.js'; export { budget } from './wasp-budget.js'`, { format: 'iife', globalName: 'wasp' }))
// The same with the inspector, for the Studio on the website. It shares one engine with the page it looks at.
writeFileSync(dist('wasp.dev.js'), await bundle(`export * from './index.js'; export { presets } from './wasp-presets.js'; export * as gesture from './wasp-gesture.js'; export * as svg from './wasp-svg.js'; export * as text from './wasp-text.js'; export { flow } from './wasp-flow.js'; export { budget } from './wasp-budget.js'; export { timeMachine } from './wasp-time.js'; export { inspect } from './inspector.js'`, { format: 'iife', globalName: 'wasp' }))
if (process.argv.includes('--site')) {
  mkdirSync(join(here, '../../public/wasp'), { recursive: true })
  for (const name of ['wasp.dev.js', 'wasp.min.js']) cpSync(dist(name), join(here, '../../public/wasp', name))
  // The MCP server as one file, so it can be used before the package is on npm.
  const { VERCEL_PROJECT_PRODUCTION_URL: host, REGISTRY_URL } = process.env
  await build({
    entryPoints: [join(here, '../wasp-mcp/src/index.ts')],
    outfile: join(here, '../../public/wasp/wasp-mcp.mjs'),
    bundle: true,
    minify: true,
    platform: 'node',
    format: 'esm',
    target: 'node20',
    define: { 'process.env.WASP_COPIED_FROM': JSON.stringify((REGISTRY_URL || (host ? `https://${host}` : 'http://localhost:3000')).replace(/\/+$/, '')) },
    banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" },
  })
}
if (existsSync(dist('cli.js'))) chmodSync(dist('cli.js'), 0o755)
cpSync(join(here, '../../LICENSE'), join(here, 'LICENSE'))

// Sizes come from the real build, minified and compressed, and the build fails if the promises are broken.
const bytes = async (contents) => gzipSync(await bundle(contents), { level: 9 }).length
const size = async (contents) => Math.round(((await bytes(contents)) / 1024) * 100) / 100
const core = await size(`export * from './wasp.js'`)
const parts = { core, 'core + scroll triggers': await size(`export * from './wasp.js'; export { onScroll } from './wasp-scroll.js'`), 'core + all scroll': await size(`export * from './wasp.js'; export * from './wasp-scroll.js'`) }
for (const name of ['motion', 'native', 'physics', 'gesture', 'text', 'svg', 'page', 'flow', 'budget', 'time', 'presets']) parts[`+ ${name}`] = Math.round(((await size(`export * from './wasp.js'; export * as extra from './wasp-${name}.js'`)) - core) * 100) / 100
parts['wasp.min.js, everything'] = Math.round((gzipSync(readFileSync(dist('wasp.min.js')), { level: 9 }).length / 1024) * 100) / 100
writeFileSync(join(here, 'sizes.json'), `${JSON.stringify(parts, null, 2)}\n`)
console.table(parts)
// In bytes: rounded to two places, a core that is a little too big would still say 6.
const budget = [[6, `export * from './wasp.js'`], [10, `export * from './wasp.js'; export * from './wasp-scroll.js'`]]
for (const [limit, contents] of budget) if ((await bytes(contents)) > limit * 1024) throw new Error(`${await bytes(contents)} bytes, over the budget of ${limit * 1024}: ${contents}`)
rmSync(work, { recursive: true, force: true })
