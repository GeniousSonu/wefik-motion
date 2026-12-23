import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { catalog } from '@/catalog/index'
import { BlockDemo } from '@/components/docs/BlockDemo'
import { PreviewScreen } from '@/components/docs/PreviewScreen'
import { blocks } from '../../../../catalog-blocks/index'

export const dynamicParams = false

export function generateStaticParams() {
  return [...catalog, ...blocks].map((item) => ({ slug: item.name }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  return { title: `${[...catalog, ...blocks].find((item) => item.name === slug)?.title} preview`, robots: { index: false } }
}

export default async function PreviewPage({ params }: Props) {
  const { slug } = await params
  // A block is a whole screen, so it is shown as it is, with no stage or settings around it.
  if (blocks.some((block) => block.name === slug)) {
    return (
      <main>
        <BlockDemo name={slug} />
      </main>
    )
  }
  const item = catalog.find((entry) => entry.name === slug)
  if (!item) notFound()
  return (
    <main>
      <h1 className="sr-only">{item.title} preview</h1>
      <PreviewScreen name={item.name} controls={item.controls} fill={item.fill} />
    </main>
  )
}
