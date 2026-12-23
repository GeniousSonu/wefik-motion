'use client'

import { LightboxGallery, type LightboxGalleryProps } from '@/components/ui/lightbox-gallery'

type DemoProps = Pick<LightboxGalleryProps, 'columns' | 'gap' | 'radius'>

const images: LightboxGalleryProps['images'] = [
  { src: '/images/landscapes/rolling-meadows.webp', alt: 'Rolling meadows' },
  { src: '/images/landscapes/heather-mist.webp', alt: 'Heather and mist' },
  { src: '/images/mountains/snow-summit.webp', alt: 'Snow summit' },
  { src: '/images/landscapes/golden-terraces.webp', alt: 'Golden terraces' },
  { src: '/images/mountains/rocky-spires.webp', alt: 'Rocky spires' },
  { src: '/images/landscapes/storm-valley.webp', alt: 'Storm valley' },
  { src: '/images/mountains/alpine-green.webp', alt: 'Alpine green' },
  { src: '/images/landscapes/green-ridges.webp', alt: 'Green ridges' },
  { src: '/images/mountains/lake-range.webp', alt: 'Lake range' },
]

export default function LightboxGalleryDemo({ columns = 3, gap = 8, radius = 8 }: DemoProps) {
  return (
    <div className="p-4">
      <LightboxGallery images={images} columns={columns} gap={gap} radius={radius} />
    </div>
  )
}
