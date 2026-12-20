import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { categoryLabels } from '@/catalog/categories'
import { catalog } from '@/catalog/index'
import { CardGrid } from '@/components/docs/CardGrid'

export const dynamicParams = false

export function generateStaticParams() {
  return [...new Set(catalog.map((item) => item.category))].map((category) => ({ category }))
}

type Props = { params: Promise<{ category: string }> }

const items = async ({ params }: Props) => {
  const { category } = await params
  return catalog.filter((item) => item.category === category)
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const [first] = await items(props)
  return { title: first && categoryLabels[first.category] }
}

export default async function CategoryPage(props: Props) {
  const found = await items(props)
  if (!found.length) notFound()
  if (found[0].category === 'backgrounds') permanentRedirect('/backgrounds')
  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-10 md:px-8">
      <h1 className="font-display text-5xl font-extrabold uppercase">{categoryLabels[found[0].category]}</h1>
      <CardGrid items={found} />
    </main>
  )
}
