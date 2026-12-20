import Link from 'next/link'
import { categoryLabels } from '@/catalog/categories'
import { categoryHref } from '@/catalog/href'
import type { ComponentMeta } from '@/catalog/types'
import { CodeBlock } from './CodeBlock'
import { InstallCommand } from './InstallCommand'
import { Pager } from './Pager'
import { Playground } from './Playground'
import { PropsTable } from './PropsTable'
import { Related } from './Related'
import { Segmented } from './Segmented'
import { manualInstall } from '@/lib/source'
import { resolveBaseUrl } from '../../../scripts/to-registry'

// 'magnetic-button' is exported as MagneticButton.
const exportName = (name: string) => name.replace(/(^|-)([a-z0-9])/g, (_, __, letter) => letter.toUpperCase())

const anchor = (title: string) => title.toLowerCase().replaceAll(' ', '-')

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 id={anchor(title)} className="font-display text-2xl font-bold uppercase">
        {title}
      </h2>
      {children}
    </section>
  )
}

/** The page for one component, wherever its address is. */
export async function ComponentPage({ item }: { item: ComponentMeta }) {
  const { files, packages } = await manualInstall(item)

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 md:px-8 xl:max-w-7xl">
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
                  <Link href="/components" className="hover:text-fg">
                    Components
                  </Link>
                  <span aria-hidden="true">/</span>
                </>
              )}
              <Link href={categoryHref(item.category)} className="hover:text-fg">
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
        <Section title="Installation">
          <Segmented
            label="Install with"
            options={[
              { label: 'CLI', panel: <InstallCommand name={item.name} base={resolveBaseUrl(process.env)} /> },
              {
                label: 'Manual',
                panel: (
                  <>
                    <p className="text-sm text-muted">1. Install the packages.</p>
                    <CodeBlock title="Terminal" code={`npm install ${packages.join(' ')}`} />
                    <p className="text-sm text-muted">2. Copy these files into your project.</p>
                    {files.map((file) => (
                      <CodeBlock key={file.destination} title={file.destination} code={file.source} />
                    ))}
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

        <Section title="Dependencies">
          <ul className="flex flex-wrap gap-2 font-mono text-sm">
            {packages.map((name) => (
              <li key={name} className="rounded-md border border-border bg-surface px-3 py-1">
                {name}
              </li>
            ))}
          </ul>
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
