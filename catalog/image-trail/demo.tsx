'use client'

import { ImageTrail, type ImageTrailProps } from '@/components/ui/image-trail'

const images = ['pyramids', 'ember-shards', 'copper-ribbons', 'neon-cubes', 'lattice-panels', 'navy-blades'].map((name) => `/images/3d-renders/${name}.webp`)

export default function ImageTrailDemo(props: Omit<ImageTrailProps, 'images'>) {
  return <ImageTrail {...props} images={images} className="h-72 w-full rounded-2xl border border-neutral-500/30" />
}
