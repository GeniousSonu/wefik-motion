'use client'

import { useWasp } from '@/hooks/wefik/use-wasp'
import { onScroll } from '@/lib/wefik/wasp-scroll'
import { animate } from '@/lib/wefik/wasp'
import { cn } from '@/lib/utils'

export type ScrollZoomProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** Image source. */
  src: string
  /** Alt text. */
  alt?: string
  /** Starting scale (a small tile). */
  fromScale?: number
  /** Starting border radius as a percentage, 0–50. */
  fromRadius?: number
  /** Height of the scroll zone in pixels. */
  scrollHeight?: number
}

/**
 * An image that starts as a rounded tile and grows to full bleed as you scroll.
 * The image is pinned in the viewport during the zoom.
 */
export function ScrollZoom({
  src,
  alt = '',
  fromScale = 0.5,
  fromRadius = 24,
  scrollHeight = 1200,
  className,
  style,
  ...props
}: ScrollZoomProps) {
  const root = useWasp<HTMLDivElement>(
    (el) => {
      const inner = el.querySelector<HTMLElement>('[data-zoom-inner]')
      if (!inner) return

      onScroll({
        trigger: el,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.5,
        animation: animate(
          inner,
          {
            scale: [fromScale, 1],
            borderRadius: [`${fromRadius}px`, '0px'],
          },
          { duration: 1, ease: 'linear', autoplay: false },
        ),
      })
    },
    [fromScale, fromRadius],
  )

  return (
    <div
      {...props}
      ref={root}
      data-slot="scroll-zoom"
      className={cn('relative', className)}
      style={{ height: scrollHeight, ...style }}
    >
      {/* sticky viewport */}
      <div className="sticky top-0 h-screen overflow-hidden">
        <div
          data-zoom-inner
          className="absolute inset-0 will-change-transform"
          style={{ borderRadius: fromRadius, transform: `scale(${fromScale})` }}
        >
          <img src={src} alt={alt} className="h-full w-full object-cover" />
        </div>
      </div>
    </div>
  )
}
