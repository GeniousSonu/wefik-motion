import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { lexer, type Token, type Tokens } from 'marked'
import { guideGroups, guides } from '@/catalog/navigation'
import { compatibility } from '@/wasp-tools/reference'
import { toCopied } from '@/wasp-tools/files'
import { migrate } from '@/wasp-tools/migrate'
import { presets } from '@/lib/wefik/wasp-presets'
import { apiReference } from './api-reference'
import { exampleFiles } from './example-install'
import { siteUrl, wefikUrl, contactUrl } from './seo'
import { waspSizes } from './wasp-package'

// Only used while pre-rendering, so the files are read at build time.
const read = (path: string) => readFileSync(join(/* turbopackIgnore: true */ process.cwd(), path), 'utf8')

const table = (head: string[], rows: string[][]) => [head, head.map(() => '---'), ...rows.map((row) => row.map((each) => each.replaceAll('|', '\\|')))].map((row) => `| ${row.join(' | ')} |`).join('\n')
const fence = (lang: string, title: string, code: string, extra = '') => `\`\`\`${lang} title="${title}"${extra}\n${code.trim()}\n\`\`\``

/**
 * Lines that start with `::` stand for something made from the code itself, so it cannot fall behind.
 *   ::example name as file.tsx   an example that runs on the page, and its code
 *   ::code name as file.tsx      the code alone
 *   ::html name as index.html    a page without a framework, in a frame, and its code
 */
const directives: Record<string, (rest: string) => string> = {
  example: (rest) => directives.code(rest).replace('\n', ` live="${rest.split(' ')[0]}"\n`),
  code: (rest) => {
    const [name, title] = rest.split(' as ')
    const file = name.includes('.') ? name : `${name}.tsx`
    return fence(title.split('.').pop()!, title, read(`src/docs/examples/${file}`))
  },
  html: (rest) => {
    const [name, title] = rest.split(' as ')
    return fence('html', title, read(`src/docs/examples/${name}.html`), ' frame')
  },
  files: () => exampleFiles.map((file) => `- \`${file}\``).join('\n'),
  migrate: (name) => {
    const before = read(`src/docs/examples/${name}.gsap.js`)
    return `${fence('js', 'before.js', before, ' plain')}\n\n${fence('js', 'after.js', toCopied(migrate(before).code), ' plain')}`
  },
  presets: () => table(['Preset', 'Kind', 'Starts on', 'What it does'], Object.entries(presets).map(([name, preset]) => [`\`${name}\``, preset.group, preset.on, preset.text])),
  browsers: () => table(['Part', 'Chrome, Edge', 'Safari', 'Firefox', 'In older browsers'], compatibility.map(({ part, chrome, safari, firefox, without }) => [part, chrome, safari, firefox, without])),
  reference: () => apiReference(),
  changelog: () => read('CHANGELOG.md').replace(/^# .*\n/, ''),
}

const facts = (): Record<string, string> => ({ SITE: siteUrl(), WEFIK: wefikUrl, CONTACT: contactUrl, CORE: String(waspSizes.core), SCROLL: String(waspSizes['core + all scroll']), ALL: String(waspSizes['wasp.min.js, everything']) })

export interface Guide {
  slug: string
  title: string
  description: string
  group: string
  /** The day the text was last gone over, as 2026-12-23. */
  updated: string
  /** The page as plain Markdown, with everything made from code written out. */
  markdown: string
}

export function readGuide(slug: string): Guide {
  const [, title, description] = guides.find(([each]) => each === slug)!
  const group = guideGroups.find((each) => each.guides.some(([own]) => own === slug))!.label
  const [, updated, body] = /^---\nupdated: (\d{4}-\d\d-\d\d)\n---\n([\s\S]*)$/.exec(read(`content/docs/${slug}.md`)) ?? []
  if (!body) throw new Error(`content/docs/${slug}.md has to start with the day it was updated`)
  const values = facts()
  const markdown = body
    .replace(/^::(\w+) ?(.*)$/gm, (line, name: string, rest: string) => {
      if (!directives[name]) throw new Error(`${slug}: there is no "${line}"`)
      return directives[name](rest)
    })
    .replace(/%([A-Z]+)%/g, (whole, name: string) => values[name] ?? whole)
    .trim()
  return { slug, title, description, group, updated, markdown }
}

/** For the copy button and the .md address: what a person or an assistant reads, without the marks for this site. */
export const asMarkdown = ({ title, description, updated, slug, markdown }: Guide) => `# ${title}\n\n${description}\n\nFrom ${siteUrl()}/docs/${slug}, updated ${updated}.\n\n${markdown.replace(/^(```\w+ title="[^"]*") .*$/gm, '$1')}\n`

/** An address for a heading: its letters and numbers, and a number after it when the page has it already. */
export function slugger() {
  const used = new Map<string, number>()
  return (text: string) => {
    const base = text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '')
    const count = used.get(base) ?? 0
    used.set(base, count + 1)
    return count ? `${base}-${count + 1}` : base
  }
}

export interface HeadingLink {
  id: string
  text: string
  depth: number
}

const plain = (tokens: Token[]): string => tokens.map((token) => ('tokens' in token && token.tokens ? plain(token.tokens) : 'text' in token ? token.text : '')).join('')

/** The page in pieces, with an address on every heading. */
export function parseGuide(markdown: string): { tokens: Token[]; headings: HeadingLink[] } {
  const tokens = lexer(markdown)
  const slug = slugger()
  const headings = tokens
    .filter((token): token is Tokens.Heading => token.type === 'heading')
    .map((token) => {
      const text = plain(token.tokens)
      const id = slug(text)
      Object.assign(token, { id })
      return { id, text, depth: token.depth }
    })
  return { tokens, headings }
}
