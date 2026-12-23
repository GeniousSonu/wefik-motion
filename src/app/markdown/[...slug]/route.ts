import { guides } from '@/catalog/navigation'
import { asMarkdown, readGuide } from '@/lib/docs'

export const dynamic = 'force-static'
export const dynamicParams = false
export const generateStaticParams = () => guides.map(([slug]) => ({ slug: slug.split('/') }))

/** A guide as plain Markdown, for the copy button and for assistants. Reached as /docs/<slug>.md. */
export async function GET(_: Request, { params }: { params: Promise<{ slug: string[] }> }) {
  // The page itself is the one search engines should list.
  return new Response(asMarkdown(readGuide((await params).slug.join('/'))), { headers: { 'content-type': 'text/markdown; charset=utf-8', 'x-robots-tag': 'noindex' } })
}
