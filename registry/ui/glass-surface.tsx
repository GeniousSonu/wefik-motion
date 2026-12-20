'use client'

import { useEffect, useId, useRef } from 'react'
import { useMediaQuery } from '@/hooks/wefik/use-media-query'
import { useRefraction } from '@/hooks/wefik/use-refraction'
import { cn } from '@/lib/utils'

// Colours live in CSS variables so the layers below read the same in every theme.
const light = '[--glass-tint:rgba(255,255,255,0.14)] [--glass-line:rgba(255,255,255,0.6)] [--glass-shine:rgba(255,255,255,0.95)] [--glass-pool:rgba(255,255,255,0.5)] [--glass-solid:#f4f4f5] [--glass-fg:#171717] [--glass-shadow:rgba(15,23,42,0.22)]'
const dark = '[--glass-tint:rgba(23,23,23,0.24)] [--glass-line:rgba(255,255,255,0.26)] [--glass-shine:rgba(255,255,255,0.55)] [--glass-pool:rgba(255,255,255,0.22)] [--glass-solid:#262626] [--glass-fg:#fafafa] [--glass-shadow:rgba(0,0,0,0.45)]'
export const glassThemes = {
  light,
  dark,
  // Written out in full: Tailwind only builds classes it can find in the source.
  auto: `${light} dark:[--glass-tint:rgba(23,23,23,0.24)] dark:[--glass-line:rgba(255,255,255,0.26)] dark:[--glass-shine:rgba(255,255,255,0.55)] dark:[--glass-pool:rgba(255,255,255,0.22)] dark:[--glass-solid:#262626] dark:[--glass-fg:#fafafa] dark:[--glass-shadow:rgba(0,0,0,0.45)]`,
}

/**
 * A damped spring as a CSS easing: it overshoots, comes back past the mark and settles, like a drop of liquid.
 * Use it with a transition of about 600ms.
 */
export const liquidEase = (() => {
  const points: string[] = []
  for (let i = 0; i <= 40; i++) {
    const t = i / 40
    const value = 1 - Math.exp(-5.2 * t) * (Math.cos(13 * t) + (5.2 / 13) * Math.sin(13 * t))
    points.push(String(Math.round(value * 1000) / 1000))
  }
  return `linear(${points.join(', ')})`
})()

export type GlassSurfaceProps = Omit<React.ComponentProps<'div'>, 'ref'> & {
  /** Ask for refraction. It happens only where the browser, size and page budget allow, so plan for plain glass too. */
  refract?: boolean
  /** How far apart red and blue bend at the rim, from 0 (no colour fringe) to about 0.3. */
  dispersion?: number
  /** Blur through a lens, in pixels. Clear (under 1) suits an icon; text needs some frost behind it to stay readable. */
  frost?: number
  /** The element to render. A span can sit inside a button. */
  as?: 'div' | 'span'
  /** Corner radius in pixels. A large value makes a pill. */
  radius?: number
  /** The glass colours: follow the page's theme, or stay light or dark. */
  theme?: 'auto' | 'light' | 'dark'
}

const layer = 'pointer-events-none absolute inset-0 -z-10 rounded-[inherit]'
const channel = { red: '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0', green: '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0', blue: '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0' }

/**
 * The glass itself: blur, tint, a thick rim with light pooled along its foot, and a glint that follows the pointer.
 * Small parts are lenses on top of that, bending what is behind them and splitting it into colour at the edge.
 * The glint listens on the nearest `[data-glass-host]` above, so glass that ignores the pointer still catches the light.
 */
export function GlassSurface({ as: Root = 'div', refract = false, dispersion = 0.14, frost = 0.6, radius = 16, theme = 'auto', className, style, children, ...props }: GlassSurfaceProps) {
  const ref = useRef<HTMLDivElement>(null)
  const id = `glass-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const solid = useMediaQuery('(prefers-reduced-transparency: reduce)')
  const map = useRefraction(ref, { radius, enabled: refract && !solid })
  const lens = refract && !solid && map
  const filter = lens ? `url("#${id}") blur(${frost}px) saturate(1.5) brightness(1.04)` : 'blur(14px) saturate(1.6)'

  // The glint: where the pointer is over the glass, as percentages, written straight to the element.
  useEffect(() => {
    const node = ref.current
    if (!node || solid || !window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) return
    const host = node.closest<HTMLElement>('[data-glass-host]') ?? node
    const move = (event: PointerEvent) => {
      const box = node.getBoundingClientRect()
      if (!box.width || !box.height) return
      node.style.setProperty('--glass-lx', `${((event.clientX - box.left) / box.width) * 100}%`)
      node.style.setProperty('--glass-ly', `${((event.clientY - box.top) / box.height) * 100}%`)
      node.style.setProperty('--glass-glint', '1')
    }
    const leave = () => node.style.setProperty('--glass-glint', '0')
    host.addEventListener('pointermove', move, { passive: true })
    host.addEventListener('pointerleave', leave, { passive: true })
    return () => {
      host.removeEventListener('pointermove', move)
      host.removeEventListener('pointerleave', leave)
    }
  }, [solid])

  return (
    <Root
      {...props}
      ref={ref as React.RefObject<never>}
      data-glass={solid ? 'solid' : lens ? 'refract' : 'lite'}
      data-theme={theme}
      className={cn('relative isolate text-(color:--glass-fg)', glassThemes[theme], className)}
      style={{ borderRadius: radius, boxShadow: `0 ${lens ? 6 : 10}px ${lens ? 18 : 30}px var(--glass-shadow), 0 1px 3px var(--glass-shadow)`, ...style }}
    >
      {lens && (
        <svg aria-hidden="true" width="0" height="0" className="pointer-events-none absolute">
          <defs>
            <filter id={id} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
              <feImage href={lens.url} x="0" y="0" width={lens.width} height={lens.height} preserveAspectRatio="none" result="surface" />
              {/* One bend per colour, red a little more than blue, so the rim splits light like a real lens. */}
              <feDisplacementMap in="SourceGraphic" in2="surface" scale={lens.scale} xChannelSelector="R" yChannelSelector="G" result="g" />
              <feDisplacementMap in="SourceGraphic" in2="surface" scale={lens.scale * (1 + dispersion)} xChannelSelector="R" yChannelSelector="G" result="r" />
              <feDisplacementMap in="SourceGraphic" in2="surface" scale={lens.scale * (1 - dispersion)} xChannelSelector="R" yChannelSelector="G" result="b" />
              <feColorMatrix in="r" type="matrix" values={channel.red} result="red" />
              <feColorMatrix in="g" type="matrix" values={channel.green} result="green" />
              <feColorMatrix in="b" type="matrix" values={channel.blue} result="blue" />
              <feBlend in="red" in2="green" mode="screen" result="yellow" />
              <feBlend in="yellow" in2="blue" mode="screen" />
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
        style={solid ? undefined : { backgroundColor: 'var(--glass-tint)', backgroundImage: 'linear-gradient(160deg, var(--glass-shine) 0%, transparent 38%)', backgroundBlendMode: 'soft-light' }}
      />
      {!solid && (
        <>
          {/* A soft sheen under the pointer, and a bright glint where the pointer is nearest the rim. */}
          <span
            aria-hidden="true"
            data-layer="sheen"
            className={cn(layer, 'transition-opacity duration-300')}
            // No blend mode here: one on any layer makes the glass its own group, and the backdrop filter then sees nothing.
            style={{ opacity: 'calc(var(--glass-glint, 0) * 0.22)', backgroundImage: 'radial-gradient(circle at var(--glass-lx, 30%) var(--glass-ly, 0%), var(--glass-shine), transparent 60%)' }}
          />
          <span
            aria-hidden="true"
            data-layer="glint"
            className={cn(layer, 'transition-opacity duration-300')}
            style={{
              padding: 1.5,
              opacity: 'calc(0.35 + var(--glass-glint, 0) * 0.65)',
              backgroundImage: 'radial-gradient(farthest-side at var(--glass-lx, 22%) var(--glass-ly, 0%), var(--glass-shine), transparent 70%)',
              mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
              WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
              WebkitMaskComposite: 'xor',
            }}
          />
        </>
      )}
      <span
        aria-hidden="true"
        data-layer="rim"
        className={layer}
        style={{
          // A thin outline, a lit upper edge, a faint lower one, and light gathered along the foot as it would be in a drop.
          boxShadow: solid
            ? 'inset 0 0 0 1px var(--glass-line)'
            : 'inset 0 0 0 1px var(--glass-line), inset 1.5px 2px 1px -1px var(--glass-shine), inset -1px -1.5px 1px -1px var(--glass-line), inset 0 -10px 16px -12px var(--glass-pool)',
        }}
      />
      {children}
    </Root>
  )
}
