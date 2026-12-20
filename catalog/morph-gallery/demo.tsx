'use client'

import { MorphGallery, type MorphGalleryProps } from '@/components/ui/morph-gallery'

const items = [
  { src: '/images/mountains/alpine-dusk.webp', alt: 'A steep, rocky alpine slope' },
  { src: '/images/landscapes/heather-mist.webp', alt: 'Hazy hills over a wide green valley' },
  { src: '/images/space/aurora-horizon.webp', alt: 'The aurora borealis over the Earth, seen from orbit' },
  { src: '/images/mountains/lake-range.webp', alt: 'Two people paddling on a lake below blue mountains' },
  { src: '/images/landscapes/golden-terraces.webp', alt: 'Rice terraces climbing a misty hillside' },
  { src: '/images/mountains/snow-summit.webp', alt: 'Snowy peaks above autumn trees' },
]

export default function MorphGalleryDemo(props: Partial<MorphGalleryProps>) {
  return <MorphGallery items={items} {...props} className="aspect-auto h-full min-h-80 w-full rounded-md" />
}
