// Installs registry items into two clean apps, exactly as a user would, then type-checks and builds them.
// Usage: pnpm test:install [name...]
import { spawn } from 'node:child_process'
import { cp, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { basename, join, resolve } from 'node:path'

const PORT = 4873
const BASE = `http://localhost:${PORT}`
const root = resolve(import.meta.dirname, '..')
const shadcn = join(root, 'node_modules', 'shadcn', 'dist', 'index.js')

// Async on purpose: the registry server below runs in this same process.
function run(command, cwd, env = {}) {
  return new Promise((done, fail) => {
    const child = spawn(command, { cwd, shell: true, stdio: 'inherit', env: { ...process.env, CI: '1', ...env } })
    child.on('exit', (code) => (code === 0 ? done() : fail(new Error(`${command} exited with ${code}`))))
  })
}

const server = createServer(async (request, response) => {
  try {
    const file = join(root, 'public', 'r', basename(new URL(request.url, BASE).pathname))
    const body = await readFile(file)
    response.writeHead(200, { 'content-type': 'application/json' }).end(body)
  } catch {
    response.writeHead(404).end()
  }
})

/** The catalog's usage example is what gets compiled, so the documented code is tested too. */
async function usageExamples(names) {
  const examples = []
  for (const name of names) {
    const meta = await readFile(join(root, 'catalog', name, 'meta.ts'), 'utf8').catch(() => readFile(join(root, 'catalog-blocks', name, 'meta.ts'), 'utf8'))
    const usage = meta.match(/usage: `([\s\S]*?)`,\r?\n/)?.[1]
    if (!usage) throw new Error(`no usage example for ${name}`)
    // The example is read as text, so what the file had to escape is put back.
    examples.push({ name, usage: usage.replace(/\\([`$\\])/g, '$1') })
  }
  return examples
}

const apps = {
  next: {
    async write(dir, examples) {
      for (const { name, usage } of examples) {
        await writeFile(join(dir, 'src', 'app', `example-${name}.tsx`), `${usage}\n`)
      }
      const imports = examples.map((e, i) => `import { Example as Example${i} } from './example-${e.name}'`)
      const body = examples.map((_, i) => `<Example${i} />`).join('')
      await writeFile(join(dir, 'src', 'app', 'page.tsx'), `${imports.join('\n')}\n\nexport default function Page() {\n  return <main>${body}</main>\n}\n`)
    },
  },
  vite: {
    async write(dir, examples) {
      for (const { name, usage } of examples) {
        await writeFile(join(dir, `example-${name}.tsx`), `${usage.replaceAll("'@/", "'~/")}\n`)
      }
      const imports = examples.map((e, i) => `import { Example as Example${i} } from './example-${e.name}'`)
      const body = examples.map((_, i) => `<Example${i} />`).join('')
      await writeFile(join(dir, 'main.tsx'), `import { createRoot } from 'react-dom/client'\nimport './index.css'\n${imports.join('\n')}\n\ncreateRoot(document.getElementById('root')!).render(<main>${body}</main>)\n`)
    },
  },
}

const requested = process.argv.slice(2)
const names = requested.length
  ? requested
  : (
      await Promise.all(['catalog', 'catalog-blocks'].map((folder) => readdir(join(root, folder), { withFileTypes: true })))
    ).flat().filter((e) => e.isDirectory()).map((e) => e.name)

let failed = false
try {
  await run('pnpm registry', root, { REGISTRY_URL: BASE })
  await new Promise((done) => server.listen(PORT, done))
  const examples = await usageExamples(names)

  for (const [app, { write }] of Object.entries(apps)) {
    const dir = await mkdtemp(join(tmpdir(), `wefik-${app}-`))
    console.log(`\n== ${app}: ${dir}`)
    try {
      await cp(join(root, 'tests', 'fixtures', app), dir, { recursive: true })
      await run('pnpm install --no-frozen-lockfile', dir)
      // The Vite app installs by short name, to prove the documented namespace entry works.
      const urls = names.map((name) => (app === 'vite' ? `@wefik-motion/${name}` : `${BASE}/r/${name}.json`)).join(' ')
      await run(`"${process.execPath}" "${shadcn}" add ${urls} --yes --overwrite`, dir)
      await write(dir, examples)
      await run('pnpm typecheck', dir)
      await run('pnpm build', dir)
      console.log(`PASS ${app}`)
      await rm(dir, { recursive: true, force: true })
    } catch (error) {
      failed = true
      console.error(`FAIL ${app} (kept at ${dir}): ${error.message}`)
    }
  }
} finally {
  server.close()
}
process.exit(failed ? 1 : 0)
