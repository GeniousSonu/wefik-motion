import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { catalog } from '@/catalog/index'
import { PreviewScreen } from '@/components/docs/PreviewScreen'

export const dynamicParams = false

export function generateStaticParams() {
  return catalog.map((item) => ({ slug: item.name }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  return { title: `${catalog.find((item) => item.name === slug)?.title} preview`, robots: { index: false } }
}

export default async function PreviewPage({ params }: Props) {
  const { slug } = await params
  const item = catalog.find((entry) => entry.name === slug)
  if (!item) notFound()
  return (
    <main>
      <h1 className="sr-only">{item.title} preview</h1>
      <PreviewScreen name={item.name} controls={item.controls} fill={item.fill} />
    </main>
  )
}
