import ts from 'typescript'

type Range = [start: number, end: number]

/** The file name a JavaScript reader would use: .tsx becomes .jsx and .ts becomes .js. */
export function jsFileName(name: string) {
  return name.replace(/\.tsx$/, '.jsx').replace(/\.ts$/, '.js')
}

function parse(source: string) {
  // A generic arrow such as `<T>(x: T) => x` only reads as a type in a plain .ts file.
  for (const [name, kind] of [['file.tsx', ts.ScriptKind.TSX], ['file.ts', ts.ScriptKind.TS]] as const) {
    const file = ts.createSourceFile(name, source, ts.ScriptTarget.Latest, true, kind)
    if (!(file as unknown as { parseDiagnostics: unknown[] }).parseDiagnostics.length) return file
  }
  throw new Error('The code could not be read as TypeScript.')
}

/**
 * Removes the types and keeps everything else as it was written: quotes, semicolons, comments and blank lines.
 * Only text is cut out, so there is no reformatting and no guess about style.
 */
export function toJs(source: string): string {
  const file = parse(source)
  const cuts: Range[] = []
  const cut = (start: number, end: number) => cuts.push([start, end])

  /** Whole statements go with the comment above them and the line they ended. */
  const cutStatement = (node: ts.Node) => {
    const comments = ts.getLeadingCommentRanges(source, node.getFullStart())
    let end = node.end
    if (source[end] === '\r') end++
    if (source[end] === '\n') end++
    cut(comments?.[0]?.pos ?? node.getStart(file), end)
  }
  /** `<...>` around a list of type arguments or parameters, tolerating a trailing comma. */
  const cutAngles = (list: ts.NodeArray<ts.Node>) => {
    let end = list.end
    while (source[end] !== '>') end++
    cut(list.pos - 1, end + 1)
  }
  const cutAnnotation = (type: ts.TypeNode) => {
    let start = type.pos - 1
    while (source[start] !== ':') start--
    while (start > 0 && /[ \t]/.test(source[start - 1])) start--
    cut(start, type.end)
  }

  const visit = (node: ts.Node): void => {
    if (ts.isTypeAliasDeclaration(node) || ts.isInterfaceDeclaration(node)) return cutStatement(node)
    if (ts.isEnumDeclaration(node) || ts.isModuleDeclaration(node)) throw new Error('Enums and namespaces cannot be turned into plain JavaScript by removing types.')
    if (ts.isFunctionDeclaration(node) && (!node.body || node.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.DeclareKeyword))) return cutStatement(node)
    if (ts.isExportDeclaration(node) && node.isTypeOnly) return cutStatement(node)
    if (ts.isImportDeclaration(node)) {
      const clause = node.importClause
      if (clause?.isTypeOnly) return cutStatement(node)
      const named = clause?.namedBindings
      if (named && ts.isNamedImports(named)) {
        const kept = named.elements.filter((element) => !element.isTypeOnly)
        if (kept.length === named.elements.length) return
        if (!kept.length && !clause.name) return cutStatement(node)
        if (!kept.length) {
          // `import Default, { type A } from` keeps the default only.
          cut(clause.name!.end, named.end)
          return
        }
        named.elements.forEach((element, index) => {
          if (!element.isTypeOnly) return
          const next = named.elements[index + 1]
          if (next) cut(element.getStart(file), next.getStart(file))
          else cut(named.elements[index - 1].end, element.end)
        })
      }
      return
    }

    if (ts.isAsExpression(node) || ts.isSatisfiesExpression(node)) cut(node.expression.end, node.end)
    else if (ts.isNonNullExpression(node)) cut(node.end - 1, node.end)
    if ('type' in node && node.type && ts.isTypeNode(node.type as ts.Node) && (ts.isParameter(node) || ts.isVariableDeclaration(node) || ts.isFunctionLike(node) || ts.isPropertyDeclaration(node))) {
      cutAnnotation(node.type as ts.TypeNode)
    }
    if ((ts.isParameter(node) || ts.isPropertyDeclaration(node)) && node.questionToken) cut(node.questionToken.getStart(file), node.questionToken.end)
    if ((ts.isCallExpression(node) || ts.isNewExpression(node) || ts.isTaggedTemplateExpression(node) || ts.isJsxOpeningLikeElement(node)) && node.typeArguments) cutAngles(node.typeArguments)
    if (ts.isFunctionLike(node) && 'typeParameters' in node && node.typeParameters) cutAngles(node.typeParameters)
    if (ts.isClassLike(node) && node.typeParameters) cutAngles(node.typeParameters)
    if (ts.canHaveModifiers(node)) {
      for (const modifier of ts.getModifiers(node) ?? []) {
        if ([ts.SyntaxKind.PublicKeyword, ts.SyntaxKind.PrivateKeyword, ts.SyntaxKind.ProtectedKeyword, ts.SyntaxKind.ReadonlyKeyword, ts.SyntaxKind.OverrideKeyword].includes(modifier.kind)) {
          let end = modifier.end
          while (/[ \t]/.test(source[end])) end++
          cut(modifier.getStart(file), end)
        }
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(file)

  // Cuts can sit inside one another (`a as unknown as B`), so overlaps are merged before applying them.
  const merged: Range[] = []
  for (const range of cuts.sort((a, b) => a[0] - b[0] || b[1] - a[1])) {
    const last = merged[merged.length - 1]
    if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1])
    else merged.push([...range])
  }
  let out = source
  for (const [start, end] of merged.reverse()) out = out.slice(0, start) + out.slice(end)

  return out.replace(/\n{3,}/g, '\n\n').replace(/^\s*\n/, '')
}
