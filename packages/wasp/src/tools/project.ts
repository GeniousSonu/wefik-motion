import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { extname, join, relative, sep } from 'node:path'
import { optimize, validate, type Finding } from './check'
import type { Framework } from './generate'

export interface Project {
  root: string
  framework: Framework
  frameworkName: string
  packageManager: 'npm' | 'pnpm' | 'yarn' | 'bun'
  typescript: boolean
  wasp: string | null
  /** Other animation libraries, with their versions. */
  others: Record<string, string>
}

const skip = new Set(['node_modules', '.git', '.next', '.nuxt', '.svelte-kit', '.astro', 'dist', 'build', 'out', 'coverage', '.vercel', '.turbo'])
const kinds = new Set(['.js', '.jsx', '.ts', '.tsx', '.mjs', '.vue', '.svelte', '.astro', '.html'])
const MOST = 3000

/** Reads what a project is made with from its package.json and lock file. */
export function detect(root: string): Project {
  const file = join(root, 'package.json')
  const pkg = existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as Record<string, Record<string, string> | undefined>) : {}
  const all: Record<string, string> = { ...pkg.devDependencies, ...pkg.dependencies }
  const names: [string, Framework, string][] = [['next', 'next', 'Next.js'], ['nuxt', 'vue', 'Nuxt'], ['astro', 'astro', 'Astro'], ['svelte', 'svelte', 'Svelte'], ['vue', 'vue', 'Vue'], ['react', 'react', 'React']]
  const match = names.find(([name]) => name in all)
  const lock = ([['pnpm-lock.yaml', 'pnpm'], ['yarn.lock', 'yarn'], ['bun.lock', 'bun'], ['bun.lockb', 'bun']] as const).find(([name]) => existsSync(join(root, name)))
  return {
    root,
    framework: match?.[1] ?? (existsSync(file) ? 'js' : 'html'),
    frameworkName: match?.[2] ?? 'plain JavaScript',
    packageManager: lock?.[1] ?? 'npm',
    typescript: 'typescript' in all || existsSync(join(root, 'tsconfig.json')),
    wasp: all['@wefik/wasp'] ?? null,
    others: Object.fromEntries(['gsap', 'lenis', '@studio-freight/lenis', 'framer-motion', 'motion', 'animejs', 'aos', 'scrollreveal', '@react-spring/web', 'locomotive-scroll'].filter((name) => name in all).map((name) => [name, all[name]])),
  }
}

export const addCommand = ({ packageManager }: Pick<Project, 'packageManager'>, name = '@wefik/wasp') => `${packageManager} ${packageManager === 'npm' ? 'install' : 'add'} ${name}`

/** Source files under a folder, leaving out what is built or installed. Links are not followed, so it cannot be led outside. */
export function sourceFiles(root: string): string[] {
  const out: string[] = []
  const visit = (folder: string) => {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      if (out.length >= MOST) return
      const path = join(folder, entry.name)
      if (entry.isDirectory() && !skip.has(entry.name) && !entry.name.startsWith('.')) visit(path)
      else if (entry.isFile() && kinds.has(extname(entry.name)) && statSync(path).size < 1_000_000) out.push(path)
    }
  }
  visit(root)
  return out
}

export interface Analysis extends Project {
  files: number
  /** How often each thing is used. */
  uses: Record<string, number>
  findings: (Finding & { file: string })[]
  advice: string[]
}

/** Looks through a project for how it moves things now, and what could be better. Reads only. */
export function analyze(root: string): Analysis {
  const project = detect(root)
  const files = sourceFiles(root)
  const uses: Record<string, number> = {}
  const findings: Analysis['findings'] = []
  let reduced = false
  const count = (name: string, code: string, pattern: RegExp) => {
    const times = code.match(pattern)?.length ?? 0
    if (times) uses[name] = (uses[name] ?? 0) + times
  }
  for (const path of files) {
    const code = readFileSync(path, 'utf8')
    reduced ||= /prefers-reduced-motion|useReducedMotion|motion-(?:reduce|safe):/.test(code)
    count('data-wasp', code, /\bdata-wasp=/g)
    count('WASP animations', code, /from ['"]@wefik\/wasp/.test(code) ? /\b(?:animate|animateNative|timeline|play|enter)\(/g : /$^/g)
    count('WASP scroll triggers', code, /from ['"]@wefik\/wasp/.test(code) ? /\bonScroll\(/g : /$^/g)
    count('GSAP calls', code, /\bgsap\.(?:to|from|fromTo|timeline|set)\(/g)
    count('scroll listeners', code, /addEventListener\(\s*['"]scroll['"]/g)
    count('frame loops', code, /requestAnimationFrame\(/g)
    count('Motion components', code, /<motion\.\w+/g)
    if (!/@wefik\/wasp|data-wasp|@\/lib\/wefik\/wasp/.test(code)) continue
    const file = relative(root, path).split(sep).join('/')
    findings.push(...[...validate(code), ...optimize(code)].map((finding) => ({ ...finding, file })))
  }
  const advice: string[] = []
  if (!project.wasp) advice.push(`WASP is not installed. Add it with: ${addCommand(project)}`)
  const same = Object.keys(project.others).filter((name) => !/lenis|locomotive/.test(name))
  if (same.length > 1) advice.push(`${same.join(' and ')} do similar work. One of them is probably enough.`)
  if ('gsap' in project.others || 'lenis' in project.others) advice.push('Common GSAP and Lenis code can be carried over with: npx wasp migrate <file>')
  if (!reduced && !uses['data-wasp'] && !uses['WASP animations'] && (uses['GSAP calls'] || uses['frame loops'])) advice.push('Nothing here follows prefers-reduced-motion. WASP does so by itself.')
  if ((uses['scroll listeners'] ?? 0) > 3) advice.push(`${uses['scroll listeners']} separate scroll listeners. onScroll shares one.`)
  if (files.length >= MOST) advice.push(`Only the first ${MOST} files were read.`)
  return { ...project, files: files.length, uses, findings, advice }
}
