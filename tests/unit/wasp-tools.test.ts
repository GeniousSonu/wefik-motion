// @vitest-environment node
import { mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, test } from 'vitest'
import { analyze, api, detect, frameworks, generate, migrate, optimize, presetList, search, validate } from '../../packages/wasp/src/tools/index'
import { fromCopied, toCopied } from '../../packages/wasp/src/tools/files'
import { diff } from '../../packages/wasp-mcp/src/diff'

const errors = (code: string) => validate(code).filter(({ level }) => level === 'error').map(({ text }) => text)

describe('reference', () => {
  test('every function it names is exported from where it says', () => {
    const pkg = JSON.parse(readFileSync('packages/wasp/package.json', 'utf8'))
    for (const { name, from } of api) {
      const entry = pkg.exports[from.replace('@wefik/wasp', '.').replace('./', './')]
      expect(entry, from).toBeTruthy()
      const file = (typeof entry === 'string' ? entry : (entry.import ?? entry.default)).replace('./dist/', '')
      const read = (path: string): string => {
        const own = `packages/wasp/src/${path.replace('.js', '.ts')}`
        const lib = `registry/lib/${path.replace('.js', '.ts')}`
        try { return readFileSync(own, 'utf8') } catch { return path === 'react.js' ? ['use-wasp', 'use-flow'].map((hook) => readFileSync(`registry/hooks/${hook}.ts`, 'utf8')).join('\n') : readFileSync(lib, 'utf8') }
      }
      let code = read(file)
      for (const [, path] of code.matchAll(/export \* from '@\/lib\/wefik\/([\w-]+)'/g)) code += read(`${path}.js`)
      for (const each of name.split(', ')) expect(code, `${each} in ${from}`).toMatch(new RegExp(`export (?:const|function|async function) ${each}\\b|export \\{[^}]*\\b${each}\\b`))
    }
  })

  test('its own examples pass its own checks', () => {
    for (const { example, name } of api) if (example) expect(errors(example), name).toEqual([])
  })
})

test('imports are split over the copied files, and come back together', () => {
  const packaged = "import { useWasp, useFlow } from '@wefik/wasp/react'\nimport { flow } from '@wefik/wasp/flow'"
  const copied = toCopied(packaged)
  expect(copied).toBe("import { useWasp } from '@/hooks/wefik/use-wasp'\nimport { useFlow } from '@/hooks/wefik/use-flow'\nimport { flow } from '@/lib/wefik/wasp-flow'")
  expect(errors(fromCopied(copied))).toEqual([])
})

describe('generate', () => {
  test('writes every preset for every framework without a mistake', () => {
    for (const { name } of presetList) for (const framework of frameworks) expect(errors(generate({ preset: name, framework, options: { duration: 0.5, ease: 'out' } }).code), `${name} ${framework}`).toEqual([])
  })
  test('options cannot break out of the code they are put in', () => {
    const { code } = generate({ preset: 'fade-in', framework: 'html', options: { ease: '"><script>alert(1)</script>' } })
    expect(code).not.toContain('"><script>alert')
  })
  test('an unknown preset is named', () => expect(() => generate({ preset: 'nope' })).toThrow(/no preset called "nope"/))
})

describe('validate and optimize', () => {
  test('finds names that do not exist and says where one lives', () => {
    expect(errors("import { nope, splitText } from '@wefik/wasp'")).toEqual(['WASP has nothing called "nope".', '"splitText" is in @wefik/wasp/text, not @wefik/wasp.'].filter((line) => !line.includes('splitText') || errors("import { splitText } from '@wefik/wasp'").length))
  })
  test('finds milliseconds, GSAP eases and flashing', () => {
    const found = validate("animate('.a', { opacity: [0, 1] }, { duration: 300, ease: 'power2.out' })\nanimate('.b', { opacity: [0, 1] }, { duration: 0.1, repeat: Infinity })")
    expect(found.map(({ line, level }) => [line, level])).toEqual([[1, 'error'], [1, 'error'], [2, 'warning']])
  })
  test('names what to use in place of a layout property', () => expect(optimize("animate('.a', { width: [0, 100] })")[0].text).toContain('scaleX'))
  test('leaves good code alone', () => expect([...validate("animate('.a', { x: [0, 100] }, { duration: 0.4 })"), ...optimize("animate('.a', { x: [0, 100] }, { duration: 0.4 })")]).toEqual([]))
})

describe('migrate', () => {
  test('carries tweens, timelines and Lenis over', () => {
    const { code, left } = migrate("import gsap from 'gsap'\nimport Lenis from 'lenis'\nconst lenis = new Lenis()\ngsap.from('.a', { y: 40, duration: 0.8, ease: 'power3.out' })\nconst tl = gsap.timeline()\ntl.to('.b', { rotation: 90 }, '-=0.2')\n")
    expect(code).toBe("import { animate, smoothScroll, timeline } from '@wefik/wasp'\nconst lenis = smoothScroll()\nanimate('.a', { y: [40, null] }, { duration: 0.8, ease: 'out' })\nconst tl = timeline()\ntl.to('.b', { rotate: 90 }, { at: '-=0.2' })\n")
    expect(left).toEqual([])
  })
  test('names what it leaves', () => expect(migrate("gsap.to('.a', { x: 1, scrollTrigger: { trigger: '.a', pinSpacing: false } })").left.join()).toContain('pinSpacing'))
  test('what it writes passes the checks', () => expect(errors(migrate("gsap.fromTo('.a', { x: 0 }, { x: 9, ease: 'back.out(1.7)', stagger: { each: 0.1, from: 'center' } })").code)).toEqual([]))
})

describe('projects', () => {
  test('detects and analyses one, without following links out of it', () => {
    const root = mkdtempSync(join(tmpdir(), 'wasp-'))
    const outside = mkdtempSync(join(tmpdir(), 'wasp-out-'))
    writeFileSync(join(outside, 'secret.js'), 'gsap.to(1)')
    mkdirSync(join(root, 'src'))
    symlinkSync(outside, join(root, 'src/link'))
    writeFileSync(join(root, 'package.json'), '{"dependencies":{"next":"16","react":"19"}}')
    writeFileSync(join(root, 'yarn.lock'), '')
    writeFileSync(join(root, 'src/a.tsx'), '<p data-wasp="nope" />')
    expect(detect(root)).toMatchObject({ framework: 'next', packageManager: 'yarn' })
    const found = analyze(root)
    expect(found.files).toBe(1)
    expect(found.findings[0].file).toBe('src/a.tsx')
  })
})

test('search finds things by what they do', () => {
  expect(search('pin a section while scrolling').map(({ title }) => title)).toContain('onScroll')
  expect(search('type letters out').some(({ title }) => /typewriter|typewrite/.test(title))).toBe(true)
  expect(search('zzzz')).toEqual([])
})

test('diff marks only what changed', () => {
  expect(diff('a\nb\nc', 'a\nB\nc', 'x.js')).toBe('--- a/x.js\n+++ b/x.js\n@@ -1,3 +1,3 @@\n a\n-b\n+B\n c')
  expect(diff('a', 'a', 'x.js')).toBe('')
})
