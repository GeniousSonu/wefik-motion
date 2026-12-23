'use client'

import { useWasp } from '@/hooks/wefik/use-wasp'
import { onScroll } from '@/lib/wefik/wasp-scroll'
import { animate } from '@/lib/wefik/wasp'
import { cn } from '@/lib/utils'

export interface ParallaxLayer {
  /** Image src. */
  src: string
  /** How much this layer moves relative to scroll: 0 = locked, 1 = scrolls with page, >1 = faster. */
  depth: number
  /** CSS object-fit position, e.g. "center". */
  position?: string
  /** z-index. Higher layers appear in front. */
  z?: number
}

export type ParallaxLayersProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** Image layers from back to front. */
  layers: ParallaxLayer[]
  /** Headline text shown on top. */
  headline?: string
  /** Sub-line or caption. */
  caption?: string
  /** Height of the scene in pixels. */
  height?: number
  /** Text colour. */
  textColor?: string
}

/** Stacked image layers that move at different depths as you scroll past the scene. */
export function ParallaxLayers({
  layers,
  headline,
  caption,
  height = 500,
  textColor,
  className,
  style,
  ...props
}: ParallaxLayersProps) {
  const root = useWasp<HTMLDivElement>(
    (el) => {
      const imgs = [...el.querySelectorAll<HTMLElement>('[data-parallax]')]
      imgs.forEach((img, i) => {
        const depth = layers[i]?.depth ?? 0.5
        // depth 0 = no motion; depth 0.5 = half scroll; depth 1 = full scroll
        const shift = (1 - depth) * height * 0.4
        onScroll({
          trigger: el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.2,
          animation: animate(img, { y: [-shift, shift] }, { duration: 1, ease: 'linear', autoplay: false }),
        })
      })
    },
    [layers, height],
  )

  return (
    <div
      {...props}
      ref={root}
      data-slot="parallax-layers"
      className={cn('relative overflow-hidden', className)}
      style={{ height, ...style }}
    >
      {layers.map((layer, i) => (
        <div
          key={i}
          data-parallax
          className="absolute inset-0 will-change-transform"
          style={{ zIndex: layer.z ?? i + 1 }}
        >
          <img
            src={layer.src}
            alt=""
            className="h-full w-full object-cover"
            style={{ objectPosition: layer.position ?? 'center' }}
            aria-hidden="true"
          />
        </div>
      ))}

      {(headline || caption) && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center text-center"
          style={{ zIndex: (layers.length + 1) * 10, color: textColor }}
        >
          {headline && (
            <h2 className="font-[family-name:var(--font-instrument-serif)] text-4xl font-normal text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]">
              {headline}
            </h2>
          )}
          {caption && (
            <p className="mt-3 text-sm font-medium text-white/80 drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)]">
              {caption}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
