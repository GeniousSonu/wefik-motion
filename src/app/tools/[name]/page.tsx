import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { listing } from '@/components/docs/PageIntro'
import { Footer } from '@/components/home/Footer'
import { tools } from '@/components/tools/list'
import { Tool } from '@/components/tools/Tool'
import { breadcrumbs, jsonLd, pageMetadata, siteUrl } from '@/lib/seo'

export const dynamicParams = false

export const generateStaticParams = () => tools.map((tool) => ({ name: tool.name }))

type Props = { params: Promise<{ name: string }> }

const find = async ({ params }: Props) => {
  const { name } = await params
  return tools.find((tool) => tool.name === name)
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const tool = await find(props)
  return tool ? pageMetadata({ title: tool.heading, description: tool.description, path: `/tools/${tool.name}`, picture: tool.name }) : {}
}

export default async function ToolPage(props: Props) {
  const tool = await find(props)
  if (!tool) notFound()
  const path = `/tools/${tool.name}`
  return (
    <main className={`${listing} max-w-6xl!`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          '@graph': [
            { '@type': 'WebApplication', name: tool.title, description: tool.description, url: siteUrl() + path, applicationCategory: 'DeveloperApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript', isAccessibleForFree: true, offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' } },
            breadcrumbs([['Tools', '/tools'], [tool.title, path]]),
          ],
        })}
      />
      <header>
        <nav aria-label="Breadcrumb" className="mb-3 text-sm text-muted">
          <Link href="/tools" className="inline-flex min-h-8 items-center transition-colors hover:text-fg">
            Tools
          </Link>
        </nav>
        <h1 className="font-display text-5xl font-extrabold text-balance uppercase">{tool.title}</h1>
        <p className="mt-3 max-w-2xl text-lg text-pretty text-muted">{tool.description}</p>
      </header>
      <Tool name={tool.name} />
      <div className="grid gap-8 pt-6 md:grid-cols-3">
        {tool.notes.map((note) => (
          <section key={note.title} className="space-y-3">
            <h2 className="font-display text-2xl font-bold uppercase">{note.title}</h2>
            <p className="leading-7 text-pretty text-muted">{note.text}</p>
          </section>
        ))}
      </div>
      <nav aria-label="Other tools" className="flex flex-wrap gap-2 pb-6">
        {tools
          .filter((other) => other !== tool)
          .map((other) => (
            <Link key={other.name} href={`/tools/${other.name}`} className="rounded-full border border-border px-4 py-2 text-sm text-muted transition-colors hover:bg-raised hover:text-fg">
              {other.title}
            </Link>
          ))}
      </nav>
      <Footer />
    </main>
  )
}
