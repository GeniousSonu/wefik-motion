#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { addCommand, analyze, api, detect, generate, migrate, optimize, presetList, sourceFiles, validate, type Finding, type Framework } from './tools/index'

const help = `WASP, the WEFIK Smooth Animation Programme

  wasp init                 Add WASP to this project and write a small setup file
  wasp doctor               Check the project and its versions
  wasp list                 List the presets, and what each part of WASP is for
  wasp add <preset>         Print code for a preset, written for your framework
  wasp validate [files]     Look for mistakes in code that uses WASP
  wasp audit                Look at how the whole project moves things
  wasp migrate <file>       Carry GSAP or Lenis code over; shows it unless --write is given

Options
  --framework <name>        html, js, react, next, vue, svelte or astro. Worked out when left out
  --no-install              init: do not run the package manager
  --write                   migrate: change the file. The old one is kept beside it as .bak
  --json                    Print results for other programs to read
`

const { values, positionals } = parseArgs({ allowPositionals: true, options: { framework: { type: 'string' }, 'no-install': { type: 'boolean' }, write: { type: 'boolean' }, json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' }, version: { type: 'boolean', short: 'v' } } })
const [command, ...rest] = positionals
const root = process.cwd()
const print = (value: unknown, text: string) => console.log(values.json ? JSON.stringify(value, null, 2) : text)
const version = (JSON.parse(readFileSync(join(import.meta.dirname, '../package.json'), 'utf8')) as { version: string }).version
const show = (findings: (Finding & { file?: string })[]) => findings.map(({ level, file, line, text }) => `  ${level.padEnd(7)} ${file ? `${file}:` : 'line '}${line}  ${text}`).join('\n')

const setups: Partial<Record<Framework, { path: string; code: string; next: string }>> = {
  next: { path: 'components/wasp-setup.tsx', code: `'use client'\n\nimport { useEffect } from 'react'\nimport { initWasp } from '@wefik/wasp'\n\n/** Starts every effect named with data-wasp. Put it once in the root layout, inside <body>. */\nexport function WaspSetup() {\n  useEffect(() => initWasp().stop, [])\n  return null\n}\n`, next: 'Add <WaspSetup /> to app/layout.tsx, inside <body>.' },
  react: { path: 'src/wasp-setup.js', code: `import { initWasp } from '@wefik/wasp'\n\n// Starts every effect named with data-wasp, now and later.\ninitWasp()\n`, next: "Import it once in your entry file: import './wasp-setup'" },
  js: { path: 'src/wasp-setup.js', code: `import { initWasp } from '@wefik/wasp'\n\n// Starts every effect named with data-wasp, now and later.\ninitWasp()\n`, next: "Import it once in your entry file: import '@/lib/wefik/wasp-setup'" },
  vue: { path: 'src/wasp-setup.js', code: `export { WaspPlugin as default } from '@wefik/wasp/vue'\n`, next: "In your entry file: import wasp from './wasp-setup', then app.use(wasp). In Nuxt, use a plugin: nuxtApp.vueApp.use(wasp)." },
}

function init(): number {
  const project = detect(root)
  const framework = (values.framework as Framework | undefined) ?? project.framework
  console.log(`This is a ${project.frameworkName} project using ${project.packageManager}.`)
  if (!project.wasp) {
    const run = addCommand(project)
    if (values['no-install'] || !existsSync(join(root, 'package.json'))) console.log(`Install it with: ${run}`)
    else {
      console.log(`Running: ${run}`)
      const [name, ...args] = run.split(' ')
      const { status } = spawnSync(name, args, { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' })
      if (status) return status
    }
  }
  const setup = setups[framework]
  if (!setup) console.log(`Try: npx wasp add rise-up --framework ${framework}`)
  else {
    const path = framework === 'next' && existsSync(join(root, 'src')) ? join('src', setup.path) : project.typescript ? setup.path.replace(/\.js$/, '.ts') : setup.path
    if (existsSync(join(root, path))) console.log(`${path} is already there and was left alone.`)
    else {
      mkdirSync(dirname(join(root, path)), { recursive: true })
      writeFileSync(join(root, path), setup.code)
      console.log(`Wrote ${path}. ${setup.next}`)
    }
    console.log('Then name an effect in your markup: <h1 data-wasp="rise-up">Hello</h1>')
  }
  return 0
}

function doctor(): number {
  const project = detect(root)
  const checks: [ok: boolean, text: string][] = [
    [Number(process.versions.node.split('.')[0]) >= 20, `Node ${process.versions.node}, 20 or newer is needed`],
    [existsSync(join(root, 'package.json')), 'package.json found'],
    [Boolean(project.wasp), project.wasp ? `@wefik/wasp ${project.wasp}` : `@wefik/wasp is not installed: ${addCommand(project)}`],
    [!project.wasp || existsSync(join(root, 'node_modules/@wefik/wasp')), 'packages are installed'],
  ]
  const react = existsSync(join(root, 'node_modules/react/package.json')) ? (JSON.parse(readFileSync(join(root, 'node_modules/react/package.json'), 'utf8')) as { version: string }).version : null
  if (react) checks.push([Number(react.split('.')[0]) >= 18, `React ${react}, 18 or newer is needed`])
  print({ ...project, checks }, `${project.frameworkName}, ${project.packageManager}${project.typescript ? ', TypeScript' : ''}\n${checks.map(([ok, text]) => `  ${ok ? 'ok ' : 'NO '} ${text}`).join('\n')}${Object.keys(project.others).length ? `\n  Also here: ${Object.entries(project.others).map((each) => each.join(' ')).join(', ')}` : ''}`)
  return checks.every(([ok]) => ok) ? 0 : 1
}

function check(): number {
  const files = (rest.length ? rest.map((file) => resolve(root, file)) : sourceFiles(root)).filter((file) => existsSync(file))
  const findings = files.flatMap((path) => {
    const code = readFileSync(path, 'utf8')
    if (!rest.length && !/@wefik\/wasp|data-wasp/.test(code)) return []
    return [...validate(code), ...optimize(code)].map((finding) => ({ ...finding, file: relative(root, path) }))
  })
  print(findings, findings.length ? show(findings) : `Nothing wrong in ${files.length} files.`)
  return findings.some(({ level }) => level === 'error') ? 1 : 0
}

const commands: Record<string, () => number> = {
  init,
  doctor,
  validate: check,
  list: () => {
    const groups = [...new Set(presetList.map(({ group }) => group))]
    print({ presets: presetList, api }, `${groups.map((group) => `${group}\n${presetList.filter((preset) => preset.group === group).map(({ name, text }) => `  ${name.padEnd(20)}${text}`).join('\n')}`).join('\n\n')}\n\nFunctions\n${api.map(({ name, from }) => `  ${name.padEnd(52)}${from}`).join('\n')}`)
    return 0
  },
  add: () => {
    if (!rest[0]) return (console.error('Which one? See: wasp list'), 1)
    const made = generate({ preset: rest[0], framework: (values.framework as Framework | undefined) ?? detect(root).framework })
    print(made, `${made.notes.map((note) => `// ${note}`).join('\n')}\n\n${made.code}`)
    return 0
  },
  audit: () => {
    const found = analyze(root)
    print(found, `${found.frameworkName}, ${found.files} files\n${Object.entries(found.uses).map(([name, times]) => `  ${String(times).padStart(5)}  ${name}`).join('\n') || '  No animation code found.'}\n${show(found.findings)}\n${found.advice.map((line) => `  * ${line}`).join('\n')}`.trimEnd())
    return 0
  },
  migrate: () => {
    if (!rest[0]) return (console.error('Which file?'), 1)
    const path = resolve(root, rest[0])
    const source = readFileSync(path, 'utf8')
    const made = migrate(source)
    if (values.write && made.changed.length) {
      writeFileSync(`${path}.bak`, source)
      writeFileSync(path, made.code)
    }
    print(made, `${values.write ? `Wrote ${rest[0]}. The old file is ${rest[0]}.bak` : made.code}\n\nCarried over: ${made.changed.join(', ') || 'nothing'}\n${made.left.length ? `Look at these yourself:\n${made.left.map((line) => `  * ${line}`).join('\n')}` : ''}`.trimEnd())
    return 0
  },
}

if (values.version) console.log(version)
else if (values.help || !command) console.log(help)
else if (!commands[command]) {
  console.error(`There is no "${command}".\n\n${help}`)
  process.exitCode = 1
} else {
  try {
    process.exitCode = commands[command]()
  } catch (error) {
    console.error(error instanceof Error ? error.message : error)
    process.exitCode = 1
  }
}
