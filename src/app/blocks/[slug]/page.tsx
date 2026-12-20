import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { BlockPager } from '@/components/docs/BlockPager'
import { BlockPreview } from '@/components/docs/BlockPreview'
import { CodeBlock } from '@/components/docs/CodeBlock'
import { InstallCommand } from '@/components/docs/InstallCommand'
import { PropsTable } from '@/components/docs/PropsTable'
import { blocks } from '../../../../catalog-blocks/index'
import { resolveBaseUrl } from '../../../../scripts/to-registry'

export const dynamicParams = false

export function generateStaticParams() {
  return blocks.map((block) => ({ slug: block.name }))
}

type Props = { params: Promise<{ slug: string }> }

const find = async ({ params }: Props) => {
  const { slug } = await params
  return blocks.find((block) => block.name === slug)
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const block = await find(props)
  return { title: block?.title, description: block?.description }
}

export default async function BlockPage(props: Props) {
  const block = await find(props)
  if (!block) notFound()
  return (
    <main className="mx-auto max-w-3xl space-y-12 px-4 py-8 md:px-8 xl:max-w-7xl">
      <div className="space-y-6">
        <header>
          <div className="mb-3 flex min-h-8 items-center justify-between gap-3">
            <nav aria-label="Breadcrumb" className="flex gap-2 text-sm text-muted">
              <Link href="/blocks" className="hover:text-fg">
                Blocks
              </Link>
            </nav>
            <BlockPager name={block.name} />
          </div>
          <h1 className="font-display text-5xl font-extrabold uppercase">{block.title}</h1>
          <p className="mt-3 text-lg text-muted">{block.description}</p>
        </header>
        <BlockPreview name={block.name} />
      </div>
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold uppercase">Installation</h2>
        <InstallCommand name={block.name} base={resolveBaseUrl(process.env)} />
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
