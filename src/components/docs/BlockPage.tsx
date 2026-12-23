import Link from 'next/link'
import { addedOn } from '@/catalog/added-on'
import { breadcrumbs, jsonLd, siteUrl } from '@/lib/seo'
import { blockHref } from '../../../catalog-blocks/index'
import type { BlockMeta } from '../../../catalog-blocks/types'
import { BlockPager } from './BlockPager'
import { BlockPreview } from './BlockPreview'
import { CodeBlock } from './CodeBlock'
import { InstallCommand } from './InstallCommand'
import { PropsTable } from './PropsTable'
import { Words } from './Words'

/** The page for one block or one landing page. */
export function BlockPage({ block }: { block: BlockMeta }) {
  const path = blockHref(block)
  const [section, home] = block.kind === 'landing' ? ['Landing pages', '/landing-pages'] : ['Blocks', '/blocks']
  return (
    <main className="mx-auto max-w-3xl space-y-12 px-4 py-8 md:px-8 xl:max-w-7xl min-[137.5rem]:max-w-[110rem]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          '@graph': [
            { '@type': 'SoftwareSourceCode', name: block.title, description: block.description, url: siteUrl() + path, image: `${siteUrl()}/og/${block.name}`, programmingLanguage: 'TypeScript', runtimePlatform: 'React', license: 'https://opensource.org/license/mit', dateCreated: addedOn[block.name] },
            breadcrumbs([[section, home], [block.title, path]]),
          ],
        })}
      />
      <div className="space-y-6">
        <header>
          <div className="mb-3 flex min-h-8 items-center justify-between gap-3">
            <nav aria-label="Breadcrumb" className="flex gap-2 text-sm text-muted">
              <Link href={home} className="inline-flex min-h-8 items-center hover:text-fg">
                {section}
              </Link>
            </nav>
            <BlockPager name={block.name} />
          </div>
          <h1 className="font-display text-5xl font-extrabold uppercase">{block.title}</h1>
          <p className="mt-3 text-lg text-muted">{block.description}</p>
        </header>
        <BlockPreview name={block.name} />
      </div>
      {block.about && (
        <div className="grid gap-8 md:grid-cols-2">
          <section className="space-y-4">
            <h2 className="font-display text-2xl font-bold uppercase">When to use it</h2>
            <p className="leading-7 text-pretty text-muted"><Words>{block.about.use}</Words></p>
          </section>
          <section className="space-y-4">
            <h2 className="font-display text-2xl font-bold uppercase">How it works</h2>
            <p className="leading-7 text-pretty text-muted"><Words>{block.about.how}</Words></p>
          </section>
        </div>
      )}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold uppercase">Installation</h2>
        <InstallCommand name={block.name} base={siteUrl()} />
      </section>
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold uppercase">Usage</h2>
        <CodeBlock title="Example.tsx" code={block.usage} />
      </section>
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold uppercase">Props</h2>
        <PropsTable props={block.props} />
      </section>
    </main>
  )
}
