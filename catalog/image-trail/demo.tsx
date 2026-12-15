'use client'

import { ImageTrail, type ImageTrailProps } from '@/components/ui/image-trail'

const images = ['/demo/1.svg', '/demo/2.svg', '/demo/3.svg', '/demo/4.svg']

export default function ImageTrailDemo(props: Omit<ImageTrailProps, 'images'>) {
  return <ImageTrail {...props} images={images} className="h-72 w-full rounded-2xl border border-neutral-500/30" />
}
