'use client'

import { useId, useRef } from 'react'
import { useMediaQuery } from '@/hooks/wefik/use-media-query'
import { useRefraction } from '@/hooks/wefik/use-refraction'
import { cn } from '@/lib/utils'

// Colours live in CSS variables so the layers below read the same in every theme.
const light = '[--glass-tint:rgba(255,255,255,0.18)] [--glass-line:rgba(255,255,255,0.65)] [--glass-shine:rgba(255,255,255,0.9)] [--glass-solid:#f4f4f5] [--glass-fg:#171717] [--glass-shadow:rgba(15,23,42,0.2)]'
export const glassThemes = {
  light,
  dark: '[--glass-tint:rgba(23,23,23,0.28)] [--glass-line:rgba(255,255,255,0.28)] [--glass-shine:rgba(255,255,255,0.4)] [--glass-solid:#262626] [--glass-fg:#fafafa] [--glass-shadow:rgba(0,0,0,0.45)]',
  auto: `${light} dark:[--glass-tint:rgba(23,23,23,0.28)] dark:[--glass-line:rgba(255,255,255,0.28)] dark:[--glass-shine:rgba(255,255,255,0.4)] dark:[--glass-solid:#262626] dark:[--glass-fg:#fafafa] dark:[--glass-shadow:rgba(0,0,0,0.45)]`,
}

export type GlassSurfaceProps = Omit<React.ComponentProps<'div'>, 'ref'> & {
  /** Ask for refraction. It happens only where the browser, size and page budget allow, so plan for plain glass too. */
  refract?: boolean
  /** The element to render. A span can sit inside a button. */
  as?: 'div' | 'span'
  /** Corner radius in pixels. A large value makes a pill. */
  radius?: number
  /** The glass colours: follow the page's theme, or stay light or dark. */
  theme?: 'auto' | 'light' | 'dark'
}

const layer = 'pointer-events-none absolute inset-0 -z-10 rounded-[inherit]'

/** The glass itself: blur, tint and a bright rim, with the lens effect on top for small parts. */
export function GlassSurface({ as: Root = 'div', refract = false, radius = 16, theme = 'auto', className, style, children, ...props }: GlassSurfaceProps) {
  const ref = useRef<HTMLDivElement>(null)
  const id = `glass-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const solid = useMediaQuery('(prefers-reduced-transparency: reduce)')
  const map = useRefraction(ref, { radius, enabled: refract && !solid })
  const lens = refract && !solid && map
  const filter = lens ? `url("#${id}") blur(2px) saturate(1.4)` : 'blur(14px) saturate(1.6)'

  return (
    <Root
      {...props}
      ref={ref as React.RefObject<never>}
      data-glass={solid ? 'solid' : lens ? 'refract' : 'lite'}
      data-theme={theme}
      className={cn('relative isolate text-(color:--glass-fg)', glassThemes[theme], className)}
      style={{ borderRadius: radius, boxShadow: `0 ${lens ? 4 : 10}px ${lens ? 14 : 30}px var(--glass-shadow)`, ...style }}
    >
      {lens && (
        <svg aria-hidden="true" width="0" height="0" className="pointer-events-none absolute">
          <defs>
            <filter id={id} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
              <feImage href={lens.url} x="0" y="0" width={lens.width} height={lens.height} preserveAspectRatio="none" result="surface" />
              <feDisplacementMap in="SourceGraphic" in2="surface" scale={lens.scale} xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </defs>
        </svg>
      )}
      <span
        aria-hidden="true"
        data-layer="backdrop"
        className={layer}
        style={solid ? { background: 'var(--glass-solid)' } : { backdropFilter: filter, WebkitBackdropFilter: lens ? undefined : filter }}
      />
      <span
        aria-hidden="true"
        data-layer="tint"
        className={layer}
        style={solid ? undefined : { backgroundColor: 'var(--glass-tint)', backgroundImage: 'linear-gradient(160deg, var(--glass-shine) 0%, transparent 42%)', backgroundBlendMode: 'soft-light' }}
      />
      <span
        aria-hidden="true"
        data-layer="rim"
        className={layer}
        style={{ boxShadow: 'inset 0 0 0 1px var(--glass-line), inset 0 1.5px 1px var(--glass-shine), inset 0 -1px 2px var(--glass-line)' }}
      />
      {children}
    </Root>
  )
}
