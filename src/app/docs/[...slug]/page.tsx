import type { Metadata } from 'next'
import Link from 'next/link'
import { guides } from '@/catalog/navigation'
import { CopyPage } from '@/components/docs/guide/CopyPage'
import { Markdown } from '@/components/docs/guide/Markdown'
import { OnThisPage } from '@/components/docs/guide/OnThisPage'
import { parseGuide, readGuide } from '@/lib/docs'
import { breadcrumbs, contactUrl, guidePicture, jsonLd, pageMetadata, siteUrl } from '@/lib/seo'

export const dynamicParams = false
export const generateStaticParams = () => guides.map(([slug]) => ({ slug: slug.split('/') }))

type Props = { params: Promise<{ slug: string[] }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).slug.join('/')
  const [, title, description] = guides.find(([each]) => each === slug)!
  return pageMetadata({ title, description, path: `/docs/${slug}`, picture: guidePicture(slug) })
}

const readable = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

export default async function GuidePage({ params }: Props) {
  const slug = (await params).slug.join('/')
  const guide = readGuide(slug)
  const { tokens, headings } = parseGuide(guide.markdown)
  // A long reference lists its sections, and not everything in them.
  const listed = headings.filter(({ depth }) => depth === 2 || (depth === 3 && headings.length < 24))
  const at = guides.findIndex(([each]) => each === slug)
  const path = `/docs/${slug}`

  return (
    <div className="mx-auto flex max-w-6xl gap-10 px-4 py-10 md:px-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          '@graph': [
            { '@type': 'TechArticle', headline: guide.title, description: guide.description, url: siteUrl() + path, dateModified: guide.updated, publisher: { '@type': 'Organization', name: 'Wefik' } },
            breadcrumbs([
              ['Docs', '/docs/introduction'],
              [guide.title, path],
            ]),
          ],
        })}
      />
      <main className="mx-auto min-w-0 max-w-3xl flex-1">
        <header className="space-y-4">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-2 text-sm text-muted">
              <li>
                <Link href="/docs/introduction" className="inline-flex min-h-8 items-center hover:text-fg">
                  Docs
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>{guide.group}</li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-fg">
                {guide.title}
              </li>
            </ol>
          </nav>
          <h1 className="font-display text-5xl leading-none font-extrabold text-balance break-words uppercase">{guide.title}</h1>
          <p className="text-lg text-pretty text-muted">{guide.description}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border pb-5 text-sm text-muted">
            <CopyPage path={path} />
            <a href={`${path}.md`} className="inline-flex min-h-9 items-center underline-offset-4 hover:text-fg hover:underline">
              View as Markdown
            </a>
            <span className="sm:ml-auto">
              Updated <time dateTime={guide.updated}>{readable.format(new Date(guide.updated))}</time>
            </span>
          </div>
        </header>
        {listed.length > 1 && (
          <details className="mt-5 rounded-md border border-border bg-surface xl:hidden">
            <summary className="flex min-h-11 cursor-pointer items-center px-4 text-sm font-medium">On this page</summary>
            <nav aria-label="On this page" className="px-4 pb-4">
              <OnThisPage headings={listed} />
            </nav>
          </details>
        )}
        <article className="space-y-5 pt-6">
          <Markdown tokens={tokens} />
        </article>
        <nav aria-label="More guides" className="mt-14 grid gap-3 sm:grid-cols-2">
          {([['Previous', guides[at - 1]], ['Next', guides[at + 1]]] as const).map(
            ([word, other]) =>
              other && (
                <Link key={word} rel={word === 'Next' ? 'next' : 'prev'} href={`/docs/${other[0]}`} className={`rounded-xl border border-border px-4 py-3 transition-colors hover:bg-raised ${word === 'Next' ? 'text-right sm:col-start-2' : ''}`}>
                  <span className="block text-xs text-muted">{word}</span>
                  <span className="font-medium">{other[1]}</span>
                </Link>
              ),
          )}
        </nav>
        <p className="mt-8 text-sm text-muted">
          Something wrong or unclear on this page?{' '}
          <a href={contactUrl} className="text-fg underline underline-offset-4">
            Tell Wefik
          </a>
          .
        </p>
      </main>
      {listed.length > 1 && (
        <nav aria-label="On this page" className="no-scrollbar sticky top-24 hidden max-h-[calc(100dvh-8rem)] w-52 shrink-0 self-start overflow-y-auto xl:block">
          <p className="pb-3 text-sm font-medium">On this page</p>
          <OnThisPage headings={listed} />
        </nav>
      )}
    </div>
  )
}
