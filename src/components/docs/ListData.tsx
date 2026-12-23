import { breadcrumbs, jsonLd, siteUrl } from '@/lib/seo'

/** Tells search engines that a page is a list, and what is on it. */
export function ListData({ name, trail, items }: { name: string; trail: [string, string][]; items: { title: string; href: string }[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={jsonLd({
        '@graph': [
          { '@type': 'CollectionPage', name, url: siteUrl() + trail[trail.length - 1][1], mainEntity: { '@type': 'ItemList', numberOfItems: items.length, itemListElement: items.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.title, url: siteUrl() + item.href })) } },
          breadcrumbs(trail),
        ],
      })}
    />
  )
}
