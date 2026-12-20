import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { catalog } from '@/catalog/index'
import { ComponentPage } from '@/components/docs/ComponentPage'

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
  return { title: item?.title, description: item?.description }
}

export default async function Page(props: Props) {
  const item = await find(props)
  if (!item) notFound()
  return <ComponentPage item={item} />
}
