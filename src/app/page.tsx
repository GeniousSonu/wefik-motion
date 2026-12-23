import { catalog } from '@/catalog/index'
import { categories } from '@/components/home/categories'
import { Arrivals } from '@/components/home/Arrivals'
import { Closing } from '@/components/home/Closing'
import { Footer } from '@/components/home/Footer'
import { Grid } from '@/components/home/Grid'
import { Hero } from '@/components/home/Hero'
import { Kinds } from '@/components/home/Kinds'
import { LiveDemo } from '@/components/home/LiveDemo'
import { Showcase } from '@/components/home/Showcase'
import { Story } from '@/components/home/Story'
import { TryIt } from '@/components/home/TryIt'
import { cardOf } from '@/lib/cards'
import { jsonLd, pageMetadata, siteName, siteUrl } from '@/lib/seo'

const description = `${catalog.length} animated React components, page sections and WASP, a small animation engine. Preview live, copy the code, own it. Free and MIT licensed.`

export const metadata = pageMetadata({ title: 'Wefik Motion: animated React components you own', absolute: true, description, path: '/' })

// What installing Magnetic Button puts in a project: the component, then what it depends on.
const files = ['components/ui/magnetic-button.tsx', 'lib/utils.ts', 'hooks/wefik/use-motion-safe.ts', 'hooks/wefik/use-fine-pointer.ts', 'lib/wefik/springs.ts']
const featured = ['helix-loader', 'halftone-card', 'line-gears', 'light-lines', 'step-slider', 'glitch-text']
const find = (name: string) => catalog.find((item) => item.name === name)!

export default function HomePage() {
  const { name, title, controls } = find('liquid-metal-button')
  return (
    <main className="mx-auto max-w-6xl px-4 md:px-8 min-[137.5rem]:max-w-[96rem]">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ '@type': 'WebSite', name: siteName, url: siteUrl(), description, publisher: { '@type': 'Organization', name: 'Wefik', url: siteUrl(), logo: `${siteUrl()}/icon.svg` } })} />
      <Hero components={catalog.length} kinds={categories.length} />
      <Kinds />
      <Showcase command={`npx shadcn@latest add ${siteUrl()}/r/magnetic-button.json`} files={files} categories={categories} />
      <LiveDemo item={{ name, title, controls }} />
      <Story />
      <Arrivals />
      <TryIt />
      <Grid items={featured.map((each) => cardOf(find(each)))} count={catalog.length} />
      <Closing />
      <Footer />
    </main>
  )
}
