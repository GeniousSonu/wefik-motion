// Checks that what the site says about each component is true: node scripts/check-docs.mjs [name …]
//   - every documented prop exists, with the default the page gives, and every prop is documented
//   - every prop a component takes is used by it
//   - every example compiles, and starts with 'use client' where a Next.js page could not render it otherwise
//   - no demo brings a second main heading into the page
//   - no demo sets a prop again after {...props}, which would leave that control dead
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import ts from 'typescript'

const root = join(import.meta.dirname, '..')
const only = process.argv.slice(2)
const read = (path) => readFileSync(join(root, path), 'utf8')
const items = [['catalog', 'registry/ui'], ['catalog-blocks', 'registry/blocks']]
  .flatMap(([from, to]) => readdirSync(join(root, from)).map((name) => ({ name, meta: `${from}/${name}/meta.ts`, demo: `${from}/${name}/demo.tsx`, file: `${to}/${name}.tsx` })))
  .filter(({ name, meta, file }) => existsSync(join(root, meta)) && existsSync(join(root, file)) && (!only.length || only.includes(name)))

const { options } = ts.parseJsonConfigFileContent(JSON.parse(read('tsconfig.json')), ts.sys, root)
const problems = []
const find = (node, test, out = []) => {
  if (test(node)) out.push(node)
  ts.forEachChild(node, (child) => void find(child, test, out))
  return out
}
const entry = (object, key) => object.properties.find((each) => ts.isPropertyAssignment(each) && each.name.text === key)?.initializer
const plain = (text) => text.replace(/['"`\s]/g, '').replace(/,([\]}])/g, '$1')

// The examples have to lie inside the project for its paths to work.
const work = join(root, 'src/__examples')
mkdirSync(work, { recursive: true })
try {
  const examples = new Map()
  for (const item of items) {
    item.source = ts.createSourceFile(item.meta, read(item.meta), ts.ScriptTarget.Latest, true)
    const usage = find(item.source, (node) => ts.isPropertyAssignment(node) && node.name.getText() === 'usage')[0]?.initializer
    if (!usage || !ts.isStringLiteralLike(usage)) continue
    // Functions cannot be handed from a server component to a client one, and hooks only run in the latter.
    const example = ts.createSourceFile('example.tsx', usage.text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
    const attribute = (node) => (ts.isJsxAttribute(node) || ts.isJsxSpreadAttribute(node)) && find(node, (each) => ts.isArrowFunction(each) && !ts.isCallExpression(each.parent)).length > 0
    const hook = (node) => ts.isCallExpression(node) && /^use[A-Z]/.test(node.expression.getText())
    if (!/^\s*'use client'/.test(usage.text) && (find(example, attribute).length || find(example, hook).length)) problems.push(`${item.name}: its example needs 'use client'`)
    const path = join(work, `${item.name}.tsx`)
    writeFileSync(path, usage.text)
    examples.set(path, item.name)
  }
  const program = ts.createProgram([...items.map(({ file }) => join(root, file)), ...examples.keys(), join(root, 'next-env.d.ts')], options)
  const checker = program.getTypeChecker()

  for (const [path, name] of examples) {
    const file = program.getSourceFile(path)
    for (const each of [...program.getSyntacticDiagnostics(file), ...program.getSemanticDiagnostics(file)]) problems.push(`${name}: its example does not compile: ${ts.flattenDiagnosticMessageText(each.messageText, ' ').slice(0, 200)}`)
  }

  for (const { name, demo, file, source } of items) {
    const code = program.getSourceFile(join(root, file))
    const functions = code.statements.filter((node) => ts.isFunctionDeclaration(node) && /^[A-Z]/.test(node.name?.text ?? '') && node.modifiers?.some(({ kind }) => kind === ts.SyntaxKind.ExportKeyword))
    const main = functions.find((node) => node.name.text.toLowerCase() === name.replaceAll('-', '')) ?? functions[0]
    const parameter = main?.parameters[0]
    if (!parameter) continue
    const type = checker.getTypeAtLocation(parameter)
    const own = new Map(type.getProperties().filter((each) => each.declarations?.some((node) => node.getSourceFile() === code)).map((each) => [each.name, undefined]))
    if (ts.isObjectBindingPattern(parameter.name)) {
      const bound = new Set()
      for (const element of parameter.name.elements) {
        const prop = (element.propertyName ?? element.name).getText()
        bound.add(prop)
        if (own.has(prop) && element.initializer) own.set(prop, element.initializer.getText())
        if (!own.has(prop) || !ts.isIdentifier(element.name)) continue
        const uses = find(main.body, (node) => ts.isIdentifier(node) && node.text === element.name.text)
        if (!uses.length) problems.push(`${name}: takes "${prop}" and never uses it`)
      }
      const rest = parameter.name.elements.find((element) => element.dotDotDotToken)
      const passed = rest && new RegExp(`\\b${rest.name.getText()}(?:\\.|\\[)`).test(main.body.getText())
      if (rest && !passed) for (const prop of own.keys()) if (!bound.has(prop) && !type.getProperty(prop).declarations.some((node) => node.getSourceFile() !== code) && !/^(on[A-Z]|children$|aria-|data-)/.test(prop) && !/<[A-Z]\w*[^>]*\{\.\.\./.test(main.body.getText())) problems.push(`${name}: "${prop}" falls through to the element`)
    }
    const list = find(source, (node) => ts.isPropertyAssignment(node) && node.name.getText() === 'props' && ts.isArrayLiteralExpression(node.initializer))[0]?.initializer.elements ?? []
    const documented = new Map(list.filter(ts.isObjectLiteralExpression).map((row) => [entry(row, 'name')?.text, entry(row, 'default')?.text]))
    for (const prop of own.keys()) if (!documented.has(prop) && !['children', 'className', 'style', 'ref'].includes(prop)) problems.push(`${name}: "${prop}" is not documented`)
    for (const [prop, said] of documented) {
      if (functions.length === 1 && !type.getProperty(prop)) problems.push(`${name}: documents "${prop}", which does not exist`)
      const real = own.get(prop)
      // A default that is a name or a piece of markup is described in words, and one set further down cannot be seen here.
      if (said !== undefined && real !== undefined && /^['"\d[-]|^(?:true|false)$/.test(real) && !real.startsWith("'var(") && plain(said) !== plain(real)) problems.push(`${name}: says "${prop}" is ${said} by default, but it is ${real.slice(0, 60)}`)
    }
    if (!existsSync(join(root, demo))) continue
    if (demo.startsWith('catalog/') && /<h1[\s>]/.test(read(demo))) problems.push(`${name}: the demo has an h1, but the page around it already has one`)
    const controls = find(source, (node) => ts.isPropertyAssignment(node) && node.name.getText() === 'prop' && ts.isStringLiteral(node.initializer)).map((node) => node.initializer.text)
    const page = ts.createSourceFile(demo, read(demo), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
    // One the demo takes by name is its own to pass on.
    const taken = new Set(find(page, ts.isBindingElement).map((node) => (node.propertyName ?? node.name).getText()))
    for (const { properties } of find(page, ts.isJsxAttributes)) {
      const spread = properties.findIndex((each) => ts.isJsxSpreadAttribute(each) && /^(props|rest)$/.test(each.expression.getText()))
      if (spread >= 0) for (const each of properties.slice(spread + 1)) if (ts.isJsxAttribute(each) && controls.includes(each.name.getText()) && !taken.has(each.name.getText()) && !new RegExp(`\\b${each.name.getText()}\\b`).test(each.initializer?.getText() ?? '')) problems.push(`${name}: the demo overrides the "${each.name.getText()}" control`)
    }
  }
} finally {
  rmSync(work, { recursive: true, force: true })
}
for (const problem of problems) console.error(problem)
console.log(`${items.length} pages checked, ${problems.length} problems`)
process.exitCode = problems.length ? 1 : 0
