import { codeToHtml } from 'shiki'
import { toJs } from '@/lib/to-js'
import { CodeView } from './CodeView'

const themes = { light: 'github-light-default', dark: 'github-dark-default' } as const
const highlight = async (code: string, lang: 'tsx' | 'jsx') => ({ code, html: await codeToHtml(code, { lang, themes, defaultColor: false }) })

/** A file's code, highlighted, with its JavaScript version when it is TypeScript. */
export async function highlightFile(title: string, code: string) {
  // Only TypeScript files get a JavaScript version: a terminal command or JSON has nothing to convert.
  const typed = /\.tsx?$/.test(title)
  const [ts, js] = await Promise.all([highlight(code, 'tsx'), typed ? highlight(toJs(code), 'jsx') : undefined])
  return { title, ts, js }
}

export async function CodeBlock({ code, title }: { code: string; title: string }) {
  return <CodeView {...await highlightFile(title, code)} />
}
