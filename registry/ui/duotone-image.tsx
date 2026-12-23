'use client'

import { useId } from 'react'
import { cn } from '@/lib/utils'

const css = `
.wefik-duotone { position: relative; overflow: hidden; display: inline-block; }
.wefik-duotone img { display: block; width: 100%; height: 100%; object-fit: cover; transition: filter var(--dt-dur, 500ms) ease; }
.wefik-duotone[data-clear="false"] img { filter: url(#var(--dt-id)) grayscale(1) url(var(--dt-filter)); }
.wefik-duotone[data-clear="true"] img { filter: none; }
@media (hover: hover) { .wefik-duotone:hover img { filter: none; } }
.wefik-duotone:active img, .wefik-duotone:focus-visible img { filter: none; }
@media (prefers-reduced-motion: reduce) { .wefik-duotone img { transition: none; } }
`

export type DuotoneImageProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** URL of the image to tint. */
  src: string
  alt?: string
  /** Colour for the shadows. */
  shadowColor?: string
  /** Colour for the highlights. */
  highlightColor?: string
  /** Remove the duotone and show the full-colour image. */
  clear?: boolean
  /** Transition duration in ms. */
  duration?: number
}

function hexToRgb(hex: string): [number, number, number] {
  const c = hex.replace('#', '')
  const full = c.length === 3 ? c.split('').map((x) => x + x).join('') : c
  const n = parseInt(full, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export function DuotoneImage({
  src,
  alt = '',
  shadowColor = '#1a1a2e',
  highlightColor = '#e8c547',
  clear = false,
  duration = 500,
  className,
  style,
  ...props
}: DuotoneImageProps) {
  const uid = useId().replace(/:/g, '')
  const filterId = `wefik-dt-${uid}`
  const [sr, sg, sb] = hexToRgb(shadowColor)
  const [hr, hg, hb] = hexToRgb(highlightColor)

  // Build the colour matrix: maps grey [0,1] to [shadow,highlight]
  // R_out = sr/255 + (hr/255 - sr/255)*input_lum
  const rSlope = (hr - sr) / 255
  const gSlope = (hg - sg) / 255
  const bSlope = (hb - sb) / 255

  return (
    <>
      <style href="wefik-duotone-image" precedence="default">{css}</style>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <filter id={filterId} colorInterpolationFilters="sRGB">
            {/* Desaturate first */}
            <feColorMatrix type="saturate" values="0" result="grey" />
            {/* Map to two colours via linear slope */}
            <feColorMatrix
              type="matrix"
              values={`${rSlope} 0 0 0 ${sr / 255}  ${gSlope} 0 0 0 ${sg / 255}  ${bSlope} 0 0 0 ${sb / 255}  0 0 0 1 0`}
            />
          </filter>
        </defs>
      </svg>
      <div
        {...props}
        data-slot="duotone-image"
        data-clear={clear}
        className={cn('wefik-duotone', className)}
        style={{ '--dt-dur': `${duration}ms`, ...style } as React.CSSProperties}
      >
        <img
          src={src}
          alt={alt}
          draggable="false"
          style={{ filter: clear ? 'none' : `url(#${filterId})` }}
        />
      </div>
    </>
  )
}
