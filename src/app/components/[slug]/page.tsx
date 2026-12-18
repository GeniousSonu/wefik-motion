import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { categoryLabels } from '@/catalog/categories'
import { catalog } from '@/catalog/index'
import { CodeBlock } from '@/components/docs/CodeBlock'
import { InstallCommand } from '@/components/docs/InstallCommand'
import { Playground } from '@/components/docs/Playground'
import { PropsTable } from '@/components/docs/PropsTable'
import { Related } from '@/components/docs/Related'
import { Segmented } from '@/components/docs/Segmented'
import { manualInstall } from '@/lib/source'
import { resolveBaseUrl } from '../../../../scripts/to-registry'

export const dynamicParams = false

// 'magnetic-button' is exported as MagneticButton.
const exportName = (name: string) => name.replace(/(^|-)([a-z0-9])/g, (_, __, letter) => letter.toUpperCase())

export function generateStaticParams() {
  return catalog.map((item) => ({ slug: item.name }))
}

type Props = { params: Promise<{ slug: string }> }

const find = async ({ params }: Props) => {
  const { slug } = await params
  return catalog.find((item) => item.name === slug)
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const item = await find(props)
  return { title: item?.title, description: item?.description }
}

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

export default async function ComponentPage(props: Props) {
  const item = await find(props)
  if (!item) notFound()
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
            <nav aria-label="Breadcrumb" className="mb-3 flex gap-2 text-sm text-muted">
              <Link href="/components" className="hover:text-fg">
                Components
              </Link>
              <span aria-hidden="true">/</span>
              <Link href={`/components/category/${item.category}`} className="hover:text-fg">
                {categoryLabels[item.category]}
              </Link>
            </nav>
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
      </Playground>
    </main>
  )
}
