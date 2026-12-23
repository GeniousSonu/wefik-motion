import { codeToHtml } from 'shiki'
import { toJs } from '@/lib/to-js'
import { CodeView } from './CodeView'

const themes = { light: 'github-light-default', dark: 'github-dark-default' } as const
const languages = { tsx: 'tsx', ts: 'tsx', js: 'jsx', jsx: 'jsx', mjs: 'jsx', json: 'json', css: 'css', html: 'html', vue: 'vue' } as const
type Language = (typeof languages)[keyof typeof languages] | 'bash'
const languageOf = (title: string): Language => (title === 'Terminal' ? 'bash' : (languages[title.split('.').pop() as keyof typeof languages] ?? 'tsx'))
const highlight = async (code: string, lang: Language) => ({ code, html: await codeToHtml(code, { lang, themes, defaultColor: false }) })

/** A file's code, highlighted, with its JavaScript version when it is TypeScript. `plain` leaves that out, for code that is only a description. */
export async function highlightFile(title: string, code: string, plain = false) {
  // Only TypeScript files get a JavaScript version: a terminal command or JSON has nothing to convert.
  const typed = !plain && /\.tsx?$/.test(title)
  const [ts, js] = await Promise.all([highlight(code, languageOf(title)), typed ? highlight(toJs(code), 'jsx') : undefined])
  return { title, ts, js }
}

export async function CodeBlock({ code, title, plain }: { code: string; title: string; plain?: boolean }) {
  return <CodeView {...await highlightFile(title, code, plain)} />
}
