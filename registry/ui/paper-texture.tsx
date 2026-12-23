'use client'

import { cn } from '@/lib/utils'

export type PaperTextureVariant = 'paper' | 'linen' | 'noise' | 'grain'

export type PaperTextureProps = React.ComponentProps<'div'> & {
  /** Texture style. */
  variant?: PaperTextureVariant
  /** Background colour of the surface. */
  background?: string
  /** Strength of the texture overlay, from 0 to 1. */
  intensity?: number
  /** Colour of the texture fibres/grain. */
  color?: string
}

// SVG filter IDs are static; we render one per variant in the page.
const FILTERS: Record<PaperTextureVariant, string> = {
  paper:  'wefik-pt-paper',
  linen:  'wefik-pt-linen',
  noise:  'wefik-pt-noise',
  grain:  'wefik-pt-grain',
}

export function PaperTexture({
  variant = 'paper',
  background,
  intensity = 0.08,
  color,
  className,
  style,
  children,
  ...props
}: PaperTextureProps) {
  const filterId = FILTERS[variant]

  const filterDef = (() => {
    switch (variant) {
      case 'paper':
        return (
          <filter id={filterId} colorInterpolationFilters="linearRGB" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.65 0.65" numOctaves="4" seed="2" stitchTiles="stitch" result="noise" />
            <feColorMatrix type="saturate" values="0" result="grey" />
            <feBlend in="SourceGraphic" in2="grey" mode="multiply" result="blend" />
            <feComposite in="blend" in2="SourceGraphic" operator="in" />
          </filter>
        )
      case 'linen':
        return (
          <filter id={filterId} colorInterpolationFilters="linearRGB" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.5 0.9" numOctaves="2" seed="5" stitchTiles="stitch" result="noise" />
            <feColorMatrix type="saturate" values="0" result="grey" />
            <feBlend in="SourceGraphic" in2="grey" mode="soft-light" result="blend" />
            <feComposite in="blend" in2="SourceGraphic" operator="in" />
          </filter>
        )
      case 'noise':
        return (
          <filter id={filterId} colorInterpolationFilters="linearRGB" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="turbulence" baseFrequency="0.8" numOctaves="1" seed="8" stitchTiles="stitch" result="noise" />
            <feColorMatrix type="saturate" values="0" result="grey" />
            <feBlend in="SourceGraphic" in2="grey" mode="overlay" result="blend" />
            <feComposite in="blend" in2="SourceGraphic" operator="in" />
          </filter>
        )
      case 'grain':
      default:
        return (
          <filter id={filterId} colorInterpolationFilters="linearRGB" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.75 0.75" numOctaves="6" seed="3" stitchTiles="stitch" result="noise" />
            <feColorMatrix type="saturate" values="0" result="grey" />
            <feBlend in="SourceGraphic" in2="grey" mode="multiply" result="blend" />
            <feComposite in="blend" in2="SourceGraphic" operator="in" />
          </filter>
        )
    }
  })()

  return (
    <div
      {...props}
      style={{ background, ...style }}
      className={cn('relative isolate overflow-hidden', className)}
    >
      {/* Hidden SVG to define the filter. */}
      <svg aria-hidden="true" className="pointer-events-none absolute h-0 w-0 overflow-hidden" xmlns="http://www.w3.org/2000/svg">
        <defs>{filterDef}</defs>
      </svg>
      {/* Texture overlay */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          opacity: intensity,
          filter: `url(#${filterId})`,
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Crect width='200' height='200' fill='${encodeURIComponent(color || '#888888')}'/%3E%3C/svg%3E")`,
          backgroundSize: '200px 200px',
        }}
      />
      {children}
    </div>
  )
}
