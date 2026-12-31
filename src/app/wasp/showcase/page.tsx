import Link from 'next/link'
import { CardGrid } from '@/components/docs/CardGrid'
import { Footer } from '@/components/home/Footer'
import { ControlBar } from '@/components/wasp/scenes/ControlBar'
import { Hero } from '@/components/wasp/scenes/Hero'
import { BudgetScene, CardStack, Ending, FlowScene, OneClock, PresetWall, ScrollStory, TenFeels } from '@/components/wasp/scenes/Scenes'
import { TimelineScene } from '@/components/wasp/scenes/TimelineScene'
import { madeWithWasp } from '@/components/wasp/made-with'
import { breadcrumbs, jsonLd, pageMetadata, siteUrl } from '@/lib/seo'

const path = '/wasp/showcase'
const description = 'Nine live scenes you can throw, scrub, slow down and rewind: hundreds of dots on one loop, scroll stories, springs, layout changes and thirty presets.'

export const metadata = pageMetadata({ title: 'WEFIK WASP showcase: live web animation examples', description, path, picture: 'wasp-showcase' })

export default function ShowcasePage() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ '@graph': [{ '@type': 'CollectionPage', name: 'WEFIK WASP showcase', description, url: siteUrl() + path }, breadcrumbs([['WASP', '/wasp'], ['Showcase', path]])] })} />
      <Hero title="WEFIK WASP showcase" lead="Everything here moves with WASP. Take hold of it.">
        <p className="max-w-md text-pretty text-muted xl:ml-auto">Scroll through nine scenes. The bar at the foot of the page slows them all down, holds them still, or shows what the engine is doing.</p>
      </Hero>
      <OneClock />
      <TenFeels />
      <TimelineScene />
      <ScrollStory />
      <CardStack />
      <FlowScene />
      <BudgetScene />
      <PresetWall />
      <section aria-labelledby="made" className="mx-auto max-w-6xl space-y-6 px-4 py-24 md:px-8 min-[137.5rem]:max-w-[96rem]">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 id="made" className="font-display text-3xl font-bold uppercase">
            Components made with it
          </h2>
          <Link href="/components?tech=WASP" className="inline-flex min-h-9 items-center text-sm text-muted transition-colors hover:text-fg">
            See every component that uses WASP <span aria-hidden="true">→</span>
          </Link>
        </div>
        <CardGrid items={madeWithWasp} />
      </section>
      <Ending />
      <div className="mx-auto max-w-6xl px-4 pb-24 md:px-8 min-[137.5rem]:max-w-[96rem]">
        <Footer />
      </div>
      <ControlBar />
    </main>
  )
}
