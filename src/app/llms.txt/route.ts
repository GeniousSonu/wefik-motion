import { indexPages, pages } from '@/lib/pages'
import { labelOf } from '@/lib/search'
import { siteName, siteUrl } from '@/lib/seo'

export const dynamic = 'force-static'

/** A plain list of the library for coding assistants, with how to install what they find. */
export function GET() {
  const base = siteUrl()
  const kinds = [...new Set(pages.map((page) => page.category))]
  const line = ({ title, href, description }: { title: string; href: string; description: string }) => `- [${title}](${base}${href}): ${description}`
  const text = [
    `# ${siteName}`,
    '> Animated React components, page sections and an animation engine (WASP). Free, MIT licensed, copied into your project as source.',
    `Install any component or block with: npx shadcn@latest add ${base}/r/NAME.json, where NAME is the last part of its address. Needs React 19 and Tailwind CSS 4.`,
    ['## Index', ...indexPages.map(line)].join('\n'),
    ...kinds.map((kind) => [`## ${labelOf(kind)}`, ...pages.filter((page) => page.category === kind).map(line)].join('\n')),
  ].join('\n\n')
  return new Response(`${text}\n`, { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
