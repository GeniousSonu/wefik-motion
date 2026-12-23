import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { componentHref } from '@/catalog/href'
import { catalog } from '@/catalog/index'
import { ComponentPage } from '@/components/docs/ComponentPage'
import { categoryCopy, pageMetadata } from '@/lib/seo'

export const dynamicParams = false

export function generateStaticParams() {
  return catalog.filter((item) => item.category === 'backgrounds').map((item) => ({ slug: item.name }))
}

type Props = { params: Promise<{ slug: string }> }

const find = async ({ params }: Props) => {
  const { slug } = await params
  return catalog.find((item) => item.name === slug && item.category === 'backgrounds')
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const item = await find(props)
  if (!item) return {}
  return pageMetadata({ title: `${item.title}: ${categoryCopy[item.category].one}`, description: item.description, path: componentHref(item), picture: item.name })
}

export default async function Page(props: Props) {
  const item = await find(props)
  if (!item) notFound()
  return <ComponentPage item={item} />
}
