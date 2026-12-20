import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { catalog } from '@/catalog/index'
import { PreviewScreen } from '@/components/docs/PreviewScreen'
import { Mosaic } from '@/components/mosaic'
import { DustWorks } from '@/components/dust-works'
import { Stillwater } from '@/components/stillwater'
import { Showreel } from '@/components/showreel'
import { Spindle } from '@/components/spindle'
import { blocks } from '../../../../catalog-blocks/index'

// The block needs photos, so its preview lends it the library's own.
const photos = [
  '/images/3d-renders/black-waves.webp',
  '/images/3d-renders/copper-ribbons.webp',
  '/images/3d-renders/ember-shards.webp',
  '/images/3d-renders/grey-folds.webp',
  '/images/3d-renders/lattice-panels.webp',
  '/images/3d-renders/navy-blades.webp',
  '/images/3d-renders/navy-plates.webp',
  '/images/3d-renders/neon-cubes.webp',
  '/images/3d-renders/pyramids.webp',
  '/images/3d-renders/sand-dunes.webp',
  '/images/flowers/aster-bloom.webp',
  '/images/flowers/cosmos.webp',
  '/images/flowers/geranium.webp',
  '/images/flowers/gerbera.webp',
  '/images/flowers/pink-chrysanthemum.webp',
  '/images/flowers/purple-asters.webp',
  '/images/flowers/red-bloom.webp',
  '/images/flowers/warm-daisies.webp',
  '/images/flowers/white-chrysanthemum.webp',
  '/images/flowers/yellow-daisies.webp',
  '/images/fractals/circle-fractal.webp',
  '/images/fractals/menger-green.webp',
  '/images/landscapes/dry-valley.webp',
  '/images/landscapes/dune-road.webp',
  '/images/landscapes/farm-hills.webp',
  '/images/landscapes/golden-terraces.webp',
  '/images/landscapes/green-ridges.webp',
  '/images/landscapes/heather-mist.webp',
  '/images/landscapes/misty-chapel.webp',
  '/images/landscapes/rolling-meadows.webp',
  '/images/landscapes/storm-valley.webp',
  '/images/landscapes/stormy-fields.webp',
  '/images/macro/crystal-colour.webp',
  '/images/macro/frost-light.webp',
  '/images/macro/snowflake.webp',
  '/images/macro/soft-seeds.webp',
  '/images/mountains/alpine-dusk.webp',
  '/images/mountains/alpine-green.webp',
  '/images/mountains/blue-peaks.webp',
  '/images/mountains/dark-ridge.webp',
  '/images/mountains/lake-range.webp',
  '/images/mountains/ridge-clouds.webp',
  '/images/mountains/rocky-spires.webp',
  '/images/mountains/snow-summit.webp',
  '/images/mountains/snowcap-valley.webp',
  '/images/mountains/wide-range.webp',
  '/images/space/andromeda.webp',
  '/images/space/aurora-horizon.webp',
  '/images/space/city-lights.webp',
  '/images/space/nebula-field.webp',
  '/images/space/solar-flare.webp',
]

export const dynamicParams = false

export function generateStaticParams() {
  return [...catalog, ...blocks].map((item) => ({ slug: item.name }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  return { title: `${[...catalog, ...blocks].find((item) => item.name === slug)?.title} preview`, robots: { index: false } }
}

export default async function PreviewPage({ params }: Props) {
  const { slug } = await params
  // A block is a whole screen, so it is shown as it is, with no stage or settings around it.
  if (slug === 'mosaic') {
    return (
      <main>
        <Mosaic images={photos} brand="Wefik Motion" />
      </main>
    )
  }
  if (slug === 'dust-works') {
    return (
      <main>
        <DustWorks />
      </main>
    )
  }
  if (slug === 'stillwater') {
    return (
      <main>
        <Stillwater />
      </main>
    )
  }
  if (slug === 'showreel') {
    const art = (name: string) => `/images/3d-renders/${name}.webp`
    return (
      <main>
        <Showreel
          media={['copper-ribbons', 'neon-cubes', 'pyramids', 'black-waves', 'ember-shards', 'lattice-panels'].map(art)}
          services={[
            { title: 'Films', text: 'Brand films and short spots, written, shot and cut by one small team.', note: 'Six weeks from first call to final cut', image: art('navy-blades') },
            { title: 'Campaigns', text: 'One idea carried across screens, streets and feeds, with every size made properly.', note: 'Planned with your launch date', image: art('grey-folds') },
            { title: 'Identity', text: 'Names, marks and a voice your team can use without asking us first.', note: 'Handed over with a short, plain guide', image: art('sand-dunes') },
          ]}
        />
      </main>
    )
  }
  if (slug === 'spindle') {
    return (
      <main>
        <Spindle />
      </main>
    )
  }
  const item = catalog.find((entry) => entry.name === slug)
  if (!item) notFound()
  return (
    <main>
      <h1 className="sr-only">{item.title} preview</h1>
      <PreviewScreen name={item.name} controls={item.controls} fill={item.fill} />
    </main>
  )
}
