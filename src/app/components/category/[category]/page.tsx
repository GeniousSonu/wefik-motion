import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { categoryLabels } from '@/catalog/categories'
import { componentHref } from '@/catalog/href'
import { catalog } from '@/catalog/index'
import type { Category } from '@/catalog/types'
import { CardGrid } from '@/components/docs/CardGrid'
import { ListData } from '@/components/docs/ListData'
import { listing, PageIntro } from '@/components/docs/PageIntro'
import { categories } from '@/lib/pages'
import { categoryCopy, pageMetadata } from '@/lib/seo'

export const dynamicParams = false

export const generateStaticParams = () => categories.map((category) => ({ category }))

type Props = { params: Promise<{ category: Category }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params
  const copy = categoryCopy[category]
  return copy ? pageMetadata({ title: copy.title, description: copy.text, path: `/components/category/${category}`, picture: `category-${category}` }) : {}
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params
  const items = catalog.filter((item) => item.category === category)
  if (!items.length) notFound()
  if (category === 'backgrounds') permanentRedirect('/backgrounds')
  return (
    <main className={listing}>
      <ListData name={categoryCopy[category].title} trail={[['Components', '/components'], [categoryLabels[category], `/components/category/${category}`]]} items={items.map((item) => ({ title: item.title, href: componentHref(item) }))} />
      <PageIntro title={categoryCopy[category].title}>{categoryCopy[category].text}</PageIntro>
      <CardGrid items={items} heading="h2" />
    </main>
  )
}
