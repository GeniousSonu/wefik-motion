import { Footer } from '@/components/home/Footer'
import { Studio } from '@/components/wasp/Studio'
import { breadcrumbs, jsonLd, pageMetadata, siteUrl } from '@/lib/seo'

const path = '/wasp/studio'
const description = 'Tune thirty animation presets, line up a timeline or write your own. Copy the code for React, Next.js, Vue, Svelte, Astro or HTML.'

export const metadata = pageMetadata({ title: 'WEFIK WASP Studio: animation editor', description, path, picture: 'wasp' })

export default function StudioPage() {
  return (
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 md:px-8 min-[137.5rem]:max-w-[110rem]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          '@graph': [
            { '@type': 'WebApplication', name: 'WEFIK WASP Studio', description, url: siteUrl() + path, applicationCategory: 'DeveloperApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript', isAccessibleForFree: true, offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' } },
            breadcrumbs([['WASP', '/wasp'], ['Studio', path]]),
          ],
        })}
      />
      <div className="max-w-2xl space-y-3">
        <h1 className="font-display text-4xl font-extrabold uppercase md:text-5xl">WASP Studio</h1>
        <p className="leading-7 text-pretty text-muted">Pick an effect, adjust it until it feels right, and copy the code. The preview is a small page of its own that loads the same build that the package ships, so what plays here is what you will get.</p>
      </div>
      <Studio />
      <Footer />
    </main>
  )
}
