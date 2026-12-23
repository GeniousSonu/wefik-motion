'use client'

import { Hint } from '../hint'
import { ImageTrail, type ImageTrailProps } from '@/components/ui/image-trail'

const images = ['pyramids', 'ember-shards', 'copper-ribbons', 'neon-cubes', 'lattice-panels', 'navy-blades'].map((name) => `/images/3d-renders/${name}.webp`)

export default function ImageTrailDemo(props: Omit<ImageTrailProps, 'images'>) {
  // The trail owns the whole preview box, so every part of it can draw pictures.
  return (
    <ImageTrail {...props} images={images} className="grid h-full w-full place-items-center">
      <p className="pointer-events-none text-sm font-medium tracking-wide text-muted"><Hint mouse="Move your mouse here" touch="The sea, this week" /></p>
    </ImageTrail>
  )
}
