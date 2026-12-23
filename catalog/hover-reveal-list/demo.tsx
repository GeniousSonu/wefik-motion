'use client'

import { HoverRevealList, type HoverRevealListProps } from '@/components/ui/hover-reveal-list'

type DemoProps = Pick<HoverRevealListProps, 'imageWidth' | 'imageHeight'>

const items: HoverRevealListProps['items'] = [
  { name: 'Morning Light', meta: 'Landscapes', image: '/images/landscapes/heather-mist.webp', imageAlt: 'Heather and mist' },
  { name: 'The Summit', meta: 'Mountains', image: '/images/mountains/snow-summit.webp', imageAlt: 'Snow summit' },
  { name: 'Valley Floor', meta: 'Landscapes', image: '/images/landscapes/storm-valley.webp', imageAlt: 'Storm valley' },
  { name: 'Golden Hour', meta: 'Landscapes', image: '/images/landscapes/golden-terraces.webp', imageAlt: 'Golden terraces' },
  { name: 'Ridge at Dusk', meta: 'Mountains', image: '/images/mountains/dark-ridge.webp', imageAlt: 'Dark ridge' },
]

export default function HoverRevealListDemo({ imageWidth = 220, imageHeight = 160 }: DemoProps) {
  return (
    <div className="mx-auto w-full max-w-sm px-4 py-8">
      <HoverRevealList items={items} imageWidth={imageWidth} imageHeight={imageHeight} />
    </div>
  )
}
