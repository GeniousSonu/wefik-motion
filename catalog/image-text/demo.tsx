'use client'

import { ImageText, type ImageTextProps } from '@/components/ui/image-text'

const pictures: Record<string, string> = { gerbera: '/images/flowers/gerbera.webp', copper: '/images/3d-renders/copper-ribbons.webp', nebula: '/images/space/nebula-field.webp', terraces: '/images/landscapes/golden-terraces.webp' }

type Props = Omit<ImageTextProps, 'fill'> & { picture?: string; fontSize?: number }

export default function ImageTextDemo({ children = 'Perennial', picture = 'gerbera', fontSize = 168, ...props }: Props) {
  return (
    <div className="grid size-full place-items-center overflow-hidden p-4">
      <ImageText {...props} fill={pictures[picture]} style={{ fontSize: `min(${fontSize}px, ${Math.round(150 / Math.max(String(children).length, 4))}cqi)` }} className="py-[0.1em] text-center leading-none text-neutral-600 dark:text-neutral-400">
        {children}
      </ImageText>
    </div>
  )
}
