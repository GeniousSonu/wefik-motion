import Link from 'next/link'
import { guides } from '@/catalog/navigation'
import { catalog } from '@/catalog/index'
import { categories } from './categories'
import { Heading } from './Heading'

const facts = [
  [String(catalog.length), 'Components', 'Each installs on its own, with only the packages it needs.'],
  [String(categories.length), 'Categories', 'Buttons, text, backgrounds, line animations and more.'],
  ['2', 'Frameworks checked', 'Install checks run in a fresh Next.js and Vite app.'],
]

const about: Record<string, string> = {
  'getting-started': 'What the library is and how a component gets into your project.',
  installation: 'Set up the command once, then add components by name.',
  customization: 'Colours, sizes and motion, changed in your own copy of the code.',
}

/** Three figures we can back, three guides, and a last way in. */
export function Closing() {
  return (
    <>
      <section aria-label="Facts" className="space-y-12 py-20">
        <Heading lead="Built in the open." tail="Yours to change.">
          MIT licensed. The source lands in your repository, so nothing is hidden behind a package.
        </Heading>
        <dl className="reveal grid gap-y-10 md:grid-cols-3 md:divide-x md:divide-border">
          {facts.map(([number, title, text]) => (
            <div key={title} className="md:px-8 md:first:pl-0">
              <dt className="sr-only">{title}</dt>
              <dd aria-hidden="true" className="text-5xl font-medium tracking-tight">
                {number}
              </dd>
              <dd className="mt-4 text-sm font-medium">{title}</dd>
              <dd className="mt-1 max-w-xs text-sm text-muted">{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-label="Guides" className="space-y-12 py-20">
        <Heading lead="From the docs." tail="Start here.">
          Short guides to the first install and what to do after it.
        </Heading>
        <div className="reveal grid gap-4 md:grid-cols-3">
          {guides
            .filter(([slug]) => slug in about)
            .map(([slug, title]) => (
              <Link key={slug} href={`/docs/${slug}`} className="rounded-[1.25rem] border border-border bg-surface p-6 transition-colors hover:border-muted">
                <span className="block font-medium">{title}</span>
                <span className="mt-2 block text-sm text-muted">{about[slug]}</span>
              </Link>
            ))}
        </div>
      </section>

      <section aria-label="Get started" className="reveal py-28 text-center">
        <h2 className="text-4xl leading-none font-medium tracking-[-0.015em] break-words md:text-6xl">
          Ready for you <span className="block text-muted">and your project.</span>
        </h2>
        <div className="mt-9 flex flex-wrap justify-center gap-2.5">
          <Link href="/components" className="rounded-3xl bg-fg px-4 py-2 text-sm font-medium text-bg transition-opacity hover:opacity-85">
            Browse components
          </Link>
          <Link href="/docs/getting-started" className="rounded-3xl bg-raised px-4 py-2 text-sm font-medium transition-opacity hover:opacity-80">
            Read the guide
          </Link>
          <Link href="/docs/changelog" className="rounded-3xl bg-raised px-4 py-2 text-sm font-medium transition-opacity hover:opacity-80">
            See what is new
          </Link>
        </div>
      </section>
    </>
  )
}
