import { guides } from '@/catalog/navigation'
import { pageMetadata } from './seo'

export function guideMetadata(slug: (typeof guides)[number][0]) {
  const [, title, description] = guides.find((guide) => guide[0] === slug)!
  return pageMetadata({ title, description, path: `/docs/${slug}`, picture: slug })
}
