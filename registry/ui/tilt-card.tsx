'use client'

import { useRef, useCallback } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

const css = `
.wefik-tilt { position: relative; transform-style: preserve-3d; transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1); will-change: transform; border-radius: var(--tilt-radius, 16px); }
.wefik-tilt:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
@media (hover: hover) { .wefik-tilt { cursor: default; } }
.wefik-tilt-glare { position: absolute; inset: 0; border-radius: inherit; overflow: hidden; pointer-events: none; z-index: 10; }
.wefik-tilt-glare::after { content: ''; position: absolute; inset: -50%; background: radial-gradient(circle at var(--glare-x, 50%) var(--glare-y, 50%), rgba(255,255,255,0.22) 0%, transparent 55%); transition: opacity 0.4s ease; opacity: var(--glare-opacity, 0); }
@media (prefers-reduced-motion: reduce) { .wefik-tilt { transition: none; } .wefik-tilt-glare::after { transition: none; } }
`

export type TiltCardProps = React.HTMLAttributes<HTMLDivElement> & {
  /** Maximum tilt angle in degrees (each axis). */
  maxTilt?: number
  /** Perspective distance in px; smaller = more dramatic. */
  perspective?: number
  /** Scale up slightly on hover. */
  scale?: number
  /** Corner radius of the card in px. */
  radius?: number
  /** Show the moving glare highlight. */
  glare?: boolean
  /** Intensity of the glare overlay, 0–1. */
  glareIntensity?: number
}

export function TiltCard({
  maxTilt = 14,
  perspective = 900,
  scale = 1.04,
  radius = 16,
  glare = true,
  glareIntensity = 0.22,
  className,
  style,
  children,
  onPointerMove,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ...props
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null)
  const motionSafe = useMotionSafe()

  const reset = useCallback(() => {
    const el = ref.current
    if (!el) return
    el.style.transform = `perspective(${perspective}px) rotateX(0deg) rotateY(0deg) scale(1)`
    el.style.setProperty('--glare-opacity', '0')
  }, [perspective])

  const track = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!motionSafe) return
      const el = ref.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const x = (event.clientX - rect.left) / rect.width - 0.5
      const y = (event.clientY - rect.top) / rect.height - 0.5
      const rotX = -y * maxTilt * 2
      const rotY = x * maxTilt * 2
      el.style.transform = `perspective(${perspective}px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${scale})`
      if (glare) {
        const gx = ((event.clientX - rect.left) / rect.width) * 100
        const gy = ((event.clientY - rect.top) / rect.height) * 100
        el.style.setProperty('--glare-x', `${gx}%`)
        el.style.setProperty('--glare-y', `${gy}%`)
        el.style.setProperty('--glare-opacity', String(glareIntensity))
      }
    },
    [motionSafe, maxTilt, perspective, scale, glare, glareIntensity],
  )

  return (
    <>
      <style href="wefik-tilt-card" precedence="default">{css}</style>
      <div
        {...props}
        ref={ref}
        data-slot="tilt-card"
        className={cn('wefik-tilt', className)}
        style={{ '--tilt-radius': `${radius}px`, touchAction: 'pan-y', ...style } as React.CSSProperties}
        onPointerMove={(e) => { track(e); onPointerMove?.(e) }}
        onPointerEnter={(e) => { track(e); onPointerEnter?.(e) }}
        onPointerLeave={(e) => { reset(); onPointerLeave?.(e) }}
        onFocus={(e) => { onFocus?.(e) }}
        onBlur={(e) => { reset(); onBlur?.(e) }}
      >
        {children}
        {glare && <div aria-hidden="true" className="wefik-tilt-glare" />}
      </div>
    </>
  )
}
