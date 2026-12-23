import type { MetadataRoute } from 'next'
import { indexPages, pages } from '@/lib/pages'
import { siteUrl } from '@/lib/seo'

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl()
  // A date is given only where one is known; a made-up "today" on every page teaches crawlers to ignore them all.
  return [{ url: base }, ...indexPages.map((page) => ({ url: base + page.href })), ...pages.map((page) => ({ url: base + page.href, ...(page.added && { lastModified: page.added }) }))]
}
