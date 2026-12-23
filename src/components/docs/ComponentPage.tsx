import Link from 'next/link'
import { addedOn } from '@/catalog/added-on'
import { categoryLabels } from '@/catalog/categories'
import { categoryHref, componentHref } from '@/catalog/href'
import type { ComponentMeta } from '@/catalog/types'
import { CodeBlock } from './CodeBlock'
import { InstallCommand } from './InstallCommand'
import { ManualInstall } from './ManualInstall'
import { Pager } from './Pager'
import { Playground } from './Playground'
import { PropsTable } from './PropsTable'
import { Related } from './Related'
import { Segmented } from './Segmented'
import { Words } from './Words'
import { breadcrumbs, categoryCopy, jsonLd, siteUrl } from '@/lib/seo'
import { factsOf } from '@/lib/tech'
import { techText } from '@/lib/tech-names'

// 'magnetic-button' is exported as MagneticButton.
const exportName = (name: string) => name.replace(/(^|-)([a-z0-9])/g, (_, __, letter) => letter.toUpperCase())

const anchor = (title: string) => title.toLowerCase().replaceAll(' ', '-')

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="min-w-0 space-y-4">
      <h2 id={anchor(title)} className="font-display text-2xl font-bold uppercase">
        {title}
      </h2>
      {children}
    </section>
  )
}

/** The page for one component, wherever its address is. */
export async function ComponentPage({ item }: { item: ComponentMeta }) {
  const { tech, packages: own, size } = factsOf(item)
  const packages = [...new Set([...own, ...(item.registryDependencies.includes('utils') ? ['clsx', 'tailwind-merge'] : [])])]
  const path = componentHref(item)
  const facts = [
    ['Made with', tech.map((name) => techText[name]).join('. ')],
    ['Works in', 'React 19 with Tailwind CSS 4. Checked in Next.js and Vite.'],
    ['Packages', own.length ? own.join(', ') : 'None beyond two small class name helpers'],
    ['Size', `${size} kB of source, compressed, with its shared files`],
    ['Reduced motion', 'Respected. It stays readable and usable with little or no movement.'],
    ['Licence', 'MIT, for personal and commercial work'],
  ]

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 md:px-8 xl:max-w-7xl min-[137.5rem]:max-w-[110rem]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          '@graph': [
            {
              '@type': 'SoftwareSourceCode',
              name: item.title,
              description: item.description,
              url: siteUrl() + path,
              image: `${siteUrl()}/og/${item.name}`,
              programmingLanguage: 'TypeScript',
              runtimePlatform: 'React',
              license: 'https://opensource.org/license/mit',
              keywords: [categoryCopy[item.category].one, ...(item.tags ?? [])].join(', '),
              dateCreated: addedOn[item.name],
              isPartOf: { '@type': 'WebSite', name: 'Wefik Motion', url: siteUrl() },
            },
            breadcrumbs([...(item.category === 'backgrounds' ? [] : ([['Components', '/components']] as [string, string][])), [categoryLabels[item.category], categoryHref(item.category)], [item.title, path]]),
          ],
        })}
      />
      <Playground
        name={item.name}
        componentName={exportName(item.name)}
        controls={item.controls}
        props={item.props}
        snippet={item.snippet}
        scrolls={item.scrolls}
        fill={item.fill}
        presets={item.presets}
        contentPreview={item.category === 'backgrounds'}
        code={<CodeBlock title="Example.tsx" code={item.usage} />}
        header={
          <header>
            <div className="mb-3 flex min-h-8 items-center justify-between gap-3">
            <nav aria-label="Breadcrumb" className="flex gap-2 text-sm text-muted">
              {item.category !== 'backgrounds' && (
                <>
                  <Link href="/components" className="inline-flex min-h-8 items-center hover:text-fg">
                    Components
                  </Link>
                  <span aria-hidden="true">/</span>
                </>
              )}
              <Link href={categoryHref(item.category)} className="inline-flex min-h-8 items-center hover:text-fg">
                {categoryLabels[item.category]}
              </Link>
            </nav>
            <Pager name={item.name} compact />
            </div>
            <h1 className="font-display text-5xl font-extrabold uppercase">
              {item.title}
            </h1>
            <p className="mt-3 text-lg text-muted">{item.description}</p>
          </header>
        }
      >
        {item.about && (
          <div className="grid gap-8 md:grid-cols-2">
            <Section title="When to use it">
              <p className="leading-7 text-pretty text-muted"><Words>{item.about.use}</Words></p>
            </Section>
            <Section title="How it works">
              <p className="leading-7 text-pretty text-muted"><Words>{item.about.how}</Words></p>
            </Section>
          </div>
        )}

        <Section title="Installation">
          <Segmented
            label="Install with"
            options={[
              { label: 'CLI', panel: <InstallCommand name={item.name} base={siteUrl()} /> },
              {
                label: 'Manual',
                panel: (
                  <>
                    {packages.length > 0 && (
                      <>
                        <p className="text-sm text-muted">Install the packages.</p>
                        <CodeBlock title="Terminal" code={`npm install ${packages.join(' ')}`} />
                      </>
                    )}
                    <p className="text-sm text-muted">Copy these files into your project.</p>
                    <ManualInstall name={item.name} />
                  </>
                ),
              },
            ]}
          />
        </Section>

        <Section title="Usage">
          <CodeBlock title="Example.tsx" code={item.usage} />
        </Section>

        <Section title="Props">
          <PropsTable props={item.props} />
        </Section>

        <Section title="Good to know">
          <dl className="grid gap-x-8 gap-y-5 text-sm sm:grid-cols-2">
            {facts.map(([term, text]) => (
              <div key={term}>
                <dt className="font-medium">{term}</dt>
                <dd className="mt-1 text-muted">{text}</dd>
              </div>
            ))}
          </dl>
        </Section>

        {item.related.length > 0 && (
          <Section title="Related">
            <Related names={item.related} />
          </Section>
        )}

        <Pager name={item.name} />
      </Playground>
    </main>
  )
}
