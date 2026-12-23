'use client'

import { PixelImage, type PixelImageProps } from '@/components/ui/pixel-image'

export default function PixelImageDemo({ picture = 'gerbera', ...props }: PixelImageProps & { picture?: string }) {
  return (
    <div className="grid size-full place-items-center p-3">
      <PixelImage key={JSON.stringify({ ...props, picture })} {...props} src={`/images/flowers/${picture}.webp`} alt="A flower, close up" className="aspect-square w-[min(24rem,70cqi,85cqh)] rounded-xl" />
    </div>
  )
}
