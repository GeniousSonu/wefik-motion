'use client'

import type { ElementType } from 'react'
import { cn } from '@/lib/utils'

export type ImageTextProps = React.HTMLAttributes<HTMLElement> & {
  /** What shows through the letters: an image address, or any CSS background image such as a gradient. */
  fill: string
  /** The picture slides behind the letters as the pointer moves. */
  follow?: boolean
  /** How much larger than the text the picture is, in percent. More gives it further to slide. */
  zoom?: number
  as?: ElementType
}

export function ImageText({ fill, follow = true, zoom = 130, as, className, style, onPointerMove, onPointerLeave, ...props }: ImageTextProps) {
  const Tag = (as ?? 'p') as 'p'
  const image = /^[\w-]+\(/.test(fill) ? fill : `url("${fill}")`
  return (
    <Tag
      {...props}
      data-slot="image-text"
      onPointerMove={(event) => {
        onPointerMove?.(event)
        if (!follow || event.pointerType === 'touch') return
        const box = event.currentTarget.getBoundingClientRect()
        event.currentTarget.style.backgroundPosition = `${((event.clientX - box.left) / box.width) * 100}% ${((event.clientY - box.top) / box.height) * 100}%`
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event)
        event.currentTarget.style.backgroundPosition = ''
      }}
      // The text colour lies under the picture, so the words can still be read while it loads or if it never does.
      className={cn('bg-current bg-clip-text bg-center font-black tracking-tight transition-[background-position] duration-500 ease-out [-webkit-text-fill-color:transparent] motion-reduce:transition-none forced-colors:[-webkit-text-fill-color:currentColor]', className)}
      style={{ backgroundImage: image, backgroundSize: `${zoom}%`, ...style }}
    />
  )
}
