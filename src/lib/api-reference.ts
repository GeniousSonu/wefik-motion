import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import ts from 'typescript'
import { api } from '@/wasp-tools/reference'
import { toCopied } from '@/wasp-tools/files'

/** The engine's files in the order they are explained, with where each is found in a project. */
const files = [
  { file: 'registry/lib/wasp.ts', from: '@/lib/wefik/wasp', title: 'Core' },
  { file: 'registry/hooks/use-wasp.ts', from: '@/hooks/wefik/use-wasp', title: 'React' },
  { file: 'registry/lib/wasp-scroll.ts', from: '@/lib/wefik/wasp-scroll', title: 'Scroll' },
  { file: 'registry/lib/wasp-motion.ts', from: '@/lib/wefik/wasp-motion', title: 'Signature movements' },
  { file: 'registry/lib/wasp-physics.ts', from: '@/lib/wefik/wasp-physics', title: 'Physics' },
  { file: 'registry/lib/wasp-gesture.ts', from: '@/lib/wefik/wasp-gesture', title: 'Gestures' },
  { file: 'registry/lib/wasp-text.ts', from: '@/lib/wefik/wasp-text', title: 'Text' },
  { file: 'registry/lib/wasp-svg.ts', from: '@/lib/wefik/wasp-svg', title: 'SVG' },
  { file: 'registry/lib/wasp-page.ts', from: '@/lib/wefik/wasp-page', title: 'Page transitions' },
  { file: 'registry/lib/wasp-flow.ts', from: '@/lib/wefik/wasp-flow', title: 'Flow' },
  { file: 'registry/hooks/use-flow.ts', from: '@/hooks/wefik/use-flow', title: 'Flow in React' },
  { file: 'registry/lib/wasp-budget.ts', from: '@/lib/wefik/wasp-budget', title: 'Budget' },
  { file: 'registry/lib/wasp-time.ts', from: '@/lib/wefik/wasp-time', title: 'Time Machine' },
  { file: 'registry/lib/wasp-native.ts', from: '@/lib/wefik/wasp-native', title: 'Browser animations' },
  { file: 'registry/lib/wasp-presets.ts', from: '@/lib/wefik/wasp-presets', title: 'Presets' },
]

const flat = (text: string) => text.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '').replace(/\s+/g, ' ').trim()
const cell = (text: string) => flat(text).replaceAll('|', '\\|')
const about = (node: ts.Node) => {
  const comment = ts.getJSDocCommentsAndTags(node).find(ts.isJSDoc)?.comment
  return (typeof comment === 'string' ? comment : '').replace(/\s+/g, ' ').trim()
}
const exported = (node: ts.Statement) => ts.canHaveModifiers(node) && ts.getModifiers(node)?.some(({ kind }) => kind === ts.SyntaxKind.ExportKeyword)

/** What a parameter without a written type is, from the value it starts with. */
const typeOf = (value?: ts.Expression) => (value && ts.isNumericLiteral(value) ? 'number' : value && ts.isStringLiteral(value) ? 'string' : value && (value.kind === ts.SyntaxKind.TrueKeyword || value.kind === ts.SyntaxKind.FalseKeyword) ? 'boolean' : 'unknown')

type Callable = ts.FunctionDeclaration | ts.ArrowFunction

/** `animate(target: Target, vars: Vars, options?: TweenOptions): Playable`, however the source takes it apart. */
function signature(name: string, node: Callable, source: ts.SourceFile): string {
  const takes = node.parameters.map((each) => {
    const label = ts.isIdentifier(each.name) ? each.name.text : 'options'
    return `${label}${each.initializer || each.questionToken ? '?' : ''}: ${each.type ? flat(each.type.getText(source)) : typeOf(each.initializer)}`
  })
  return `${name}(${takes.join(', ')})${node.type ? `: ${flat(node.type.getText(source))}` : ''}`
}

function members(list: readonly ts.TypeElement[], source: ts.SourceFile): string {
  const rows = list.filter((each): each is ts.PropertySignature | ts.MethodSignature => ts.isPropertySignature(each) || ts.isMethodSignature(each))
  const line = (each: (typeof rows)[number]) => {
    const type = ts.isMethodSignature(each) ? `(${each.parameters.map((one) => one.getText(source)).join(', ')}) => ${each.type?.getText(source) ?? 'void'}` : (each.type?.getText(source) ?? '')
    return `| \`${each.name.getText(source)}${each.questionToken ? '?' : ''}\` | \`${cell(type)}\` | ${cell(about(each))} |`
  }
  return ['| Name | Type | What it does |', '| --- | --- | --- |', ...rows.map(line)].join('\n')
}

/** The reference as Markdown, read from the source files each time the site is built. */
export function apiReference(): string {
  const text = files
    .map(({ file, from, title }) => {
      const source = ts.createSourceFile(file, readFileSync(join(/* turbopackIgnore: true */ process.cwd(), file), 'utf8'), ts.ScriptTarget.Latest, true)
      const calls: string[] = []
      const shapes: string[] = []
      for (const node of source.statements.filter(exported)) {
        if (ts.isInterfaceDeclaration(node)) {
          const more = node.heritageClauses?.flatMap(({ types }) => types.map((each) => `\`${flat(each.getText(source))}\``)).join(' and ')
          shapes.push([`### ${node.name.text}`, about(node), more && `Also has everything in ${more}.`, members(node.members, source)].filter(Boolean).join('\n\n'))
        } else if (ts.isTypeAliasDeclaration(node)) {
          shapes.push([`### ${node.name.text}`, about(node), `\`\`\`ts title="${from}"\ntype ${node.name.text} = ${flat(node.type.getText(source)).replace(/^\| /, '')}\n\`\`\``].filter(Boolean).join('\n\n'))
        } else {
          const named = ts.isFunctionDeclaration(node) ? [{ name: node.name!.text, value: node as ts.Node }] : ts.isVariableStatement(node) ? node.declarationList.declarations.map((each) => ({ name: each.name.getText(source), value: each.initializer as ts.Node })) : []
          for (const { name, value } of named) {
            // The names people are meant to use are the ones with an entry; the rest is for the engine's other files.
            const entry = api.find((each) => each.name.split(', ').includes(name))
            if (!entry) continue
            const callable = ts.isFunctionDeclaration(value) || ts.isArrowFunction(value)
            const text = entry.name.includes(',') ? about(node) || entry.text : entry.text
            const written = callable ? signature(name, value, source) : ts.isObjectLiteralExpression(value) ? `const ${name}: { ${value.properties.map((each) => each.name?.getText(source)).join(', ')} }` : `const ${name}`
            const example = entry.example && entry.name.split(', ')[0] === name ? `\`\`\`ts title="Example"\n${toCopied(entry.example)}\n\`\`\`` : ''
            calls.push([`### ${name}`, text, `\`\`\`ts title="${from}"\n${written}\n\`\`\``, example].filter(Boolean).join('\n\n'))
          }
        }
      }
      return [`## ${title}`, `Import from \`${from}\`.`, ...calls, ...shapes].join('\n\n')
    })
    .join('\n\n')
  return toCopied(text)
}
