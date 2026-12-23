import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/seo'

// Previews are left crawlable on purpose: they carry noindex, and a crawler has to be let in to read that.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/', disallow: ['/source/', '/search.json'] }, sitemap: `${siteUrl()}/sitemap.xml` }
}
