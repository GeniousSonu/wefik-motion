import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { componentHref } from '@/catalog/href'
import { catalog } from '@/catalog/index'
import { ComponentPage } from '@/components/docs/ComponentPage'
import { categoryCopy, pageMetadata } from '@/lib/seo'

export const dynamicParams = false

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
  if (!item) return {}
  return pageMetadata({ title: `${item.title}: ${categoryCopy[item.category].one}`, description: item.description, path: componentHref(item), picture: item.name })
}

export default async function Page(props: Props) {
  const item = await find(props)
  if (!item) notFound()
  // Backgrounds used to live here, so old links are sent on to their new address.
  if (item.category === 'backgrounds') permanentRedirect(`/backgrounds/${item.name}`)
  return <ComponentPage item={item} />
}
