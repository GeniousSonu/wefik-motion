'use client'

import { Coverflow, type CoverflowProps } from '@/components/ui/coverflow'

type DemoProps = Pick<CoverflowProps, 'sideAngle' | 'visibleSides' | 'radius' | 'reflection'>

const items: CoverflowProps['items'] = [
  { src: '/images/mountains/alpine-dusk.webp', alt: 'Alpine dusk' },
  { src: '/images/mountains/alpine-green.webp', alt: 'Alpine green' },
  { src: '/images/mountains/blue-peaks.webp', alt: 'Blue peaks' },
  { src: '/images/mountains/dark-ridge.webp', alt: 'Dark ridge' },
  { src: '/images/mountains/lake-range.webp', alt: 'Lake range' },
]

export default function CoverflowDemo({ sideAngle = 55, visibleSides = 2, radius = 8, reflection = false }: DemoProps) {
  return (
    <div className="flex h-full w-full items-center justify-center overflow-hidden px-4 py-6">
      <Coverflow
        items={items}
        itemWidth={160}
        itemHeight={220}
        sideAngle={sideAngle}
        visibleSides={visibleSides}
        radius={radius}
        reflection={reflection}
        defaultIndex={2}
      />
    </div>
  )
}
