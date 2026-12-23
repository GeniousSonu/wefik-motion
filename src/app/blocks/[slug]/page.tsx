import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { BlockPage } from '@/components/docs/BlockPage'
import { pageMetadata } from '@/lib/seo'
import { blockHref, blocks } from '../../../../catalog-blocks/index'

export const dynamicParams = false

const listed = blocks.filter((block) => block.kind !== 'landing')

export const generateStaticParams = () => listed.map((block) => ({ slug: block.name }))

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const block = listed.find((entry) => entry.name === slug)
  return block ? pageMetadata({ title: `${block.title}: React page section`, description: block.description, path: blockHref(block), picture: block.name }) : {}
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  const block = listed.find((entry) => entry.name === slug)
  if (!block) notFound()
  return <BlockPage block={block} />
}
