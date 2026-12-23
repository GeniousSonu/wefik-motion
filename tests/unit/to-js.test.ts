import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import ts from 'typescript'
import { catalog } from '@/catalog/index'
import { jsFileName, toJs } from '@/lib/to-js'

// Both versions go through the same compiler: if they emit the same program, only types were removed.
const emit = (code: string, jsx = true) =>
  ts.transpileModule(code, {
    fileName: jsx ? 'file.tsx' : 'file.ts',
    reportDiagnostics: true,
    compilerOptions: { target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.Preserve },
  })

test('type annotations, generics, assertions and type-only code are removed', () => {
  const source = `import type { Foo } from './foo'
import { type Bar, baz } from './bar'

type Props = { a: number }

interface Extra {
  b: string
}

export function f<T>(value: T, size?: number): T {
  const list = useRef<HTMLDivElement>(null)
  const n = (value as unknown as number)!
  return value satisfies T
}
`
  const out = toJs(source)
  expect(out).toBe(`import { baz } from './bar'

export function f(value, size) {
  const list = useRef(null)
  const n = value
  return value
}
`)
})

test('layout is kept: quotes, no semicolons added, comments and blank lines stay', () => {
  const out = toJs(`// Says hello.
export const hello = (name: string): string => {
  return \`hi \${name}\`
}
`)
  expect(out).toBe(`// Says hello.
export const hello = (name) => {
  return \`hi \${name}\`
}
`)
})

test('brackets that only held an assertion go, but brackets that keep the meaning stay', () => {
  expect(toJs('const a = (window as Foo).bar\nconst b = (x + y as number) * 2\nconst c = new (make() as Maker).Thing()\n')).toBe('const a = window.bar\nconst b = (x + y) * 2\nconst c = new (make()).Thing()\n')
})

test('a function inside a type argument is part of the type', () => {
  expect(toJs(`function f({ a }: Props) {\n  const x = useRef<{ stop?: () => void } | null>(null)\n  const y = ({ a: 1 } as Map)[a]\n  return () => ({ y } as Foo)\n}\n`)).toBe(`function f({ a }) {\n  const x = useRef(null)\n  const y = { a: 1 }[a]\n  return () => ({ y })\n}\n`)
})

test('an object destructured with a type keeps its braces', () => {
  expect(toJs(`export function A({ x = 1, ...rest }: Props) {\n  return <i {...rest} />\n}\n`)).toBe(`export function A({ x = 1, ...rest }) {\n  return <i {...rest} />\n}\n`)
})

test('file names follow: .tsx becomes .jsx and .ts becomes .js', () => {
  expect(jsFileName('Example.tsx')).toBe('Example.jsx')
  expect(jsFileName('components/ui/magnetic-button.tsx')).toBe('components/ui/magnetic-button.jsx')
  expect(jsFileName('hooks/wefik/use-motion-safe.ts')).toBe('hooks/wefik/use-motion-safe.js')
  expect(jsFileName('Terminal')).toBe('Terminal')
})

const sources = (dir: string) => readdirSync(join('registry', dir)).map((file) => [`${dir}/${file}`, readFileSync(join('registry', dir, file), 'utf8')] as const)

test.each([...sources('ui'), ...sources('hooks'), ...sources('lib')])('%s: the JavaScript does the same as the TypeScript', (name, source) => {
  const js = toJs(source)
  const jsx = name.endsWith('.tsx')
  expect(emit(js, jsx).diagnostics).toEqual([])
  expect(emit(js, jsx).outputText).toBe(emit(source, jsx).outputText)
  // Nothing is left that only TypeScript understands.
  expect(js).not.toMatch(/^\s*(export )?(type|interface) \w+/m)
})

test.each(catalog.map((item) => [item.name, item.usage] as const))('%s: the usage example converts', (_name, usage) => {
  expect(emit(toJs(usage)).diagnostics).toEqual([])
  expect(emit(toJs(usage)).outputText).toBe(emit(usage).outputText)
})

test('an import that ends in several type-only names keeps just the value names', () => {
  expect(toJs(`import { useRef, type KeyboardEvent, type ReactNode, type RefObject } from 'react'\n`)).toBe(`import { useRef } from 'react'\n`)
  expect(toJs(`import { type A, useRef, type B, type C, useState } from 'react'\n`)).toBe(`import { useRef, useState } from 'react'\n`)
})
