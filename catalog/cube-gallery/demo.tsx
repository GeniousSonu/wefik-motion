'use client'

import { CubeGallery, type CubeGalleryProps } from '@/components/ui/cube-gallery'

const faces = [
  { src: '/images/landscapes/golden-terraces.webp', alt: 'Golden terraces' },
  { src: '/images/mountains/blue-peaks.webp', alt: 'Blue peaks' },
  { src: '/images/landscapes/heather-mist.webp', alt: 'Heather in mist' },
  { src: '/images/mountains/snow-summit.webp', alt: 'Snow summit' },
  { src: '/images/landscapes/dune-road.webp', alt: 'Road through dunes' },
  { src: '/images/landscapes/misty-chapel.webp', alt: 'Chapel in mist' },
]

export default function CubeGalleryDemo(props: CubeGalleryProps) {
  return <CubeGallery {...props} faces={faces} />
}
