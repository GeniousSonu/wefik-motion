'use client'

import { useId, useRef } from 'react'
import { cn } from '@/lib/utils'

const css = `
.wefik-liquid { position: relative; display: inline-block; overflow: hidden; }
.wefik-liquid img { display: block; width: 100%; height: 100%; object-fit: cover; }
@media (prefers-reduced-motion: reduce) { .wefik-liquid feDisplacementMap { scale: 0; } }
`

export type LiquidImageProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  src: string
  alt?: string
  /** Maximum displacement in pixels. */
  strength?: number
  /** Radius of the turbulence, as a baseFrequency. Smaller = wider ripples. */
  frequency?: number
}

export function LiquidImage({
  src,
  alt = '',
  strength = 20,
  frequency = 0.015,
  className,
  style,
  onPointerMove,
  onPointerLeave,
  ...props
}: LiquidImageProps) {
  const uid = useId().replace(/:/g, '')
  const filterId = `wefik-liquid-${uid}`
  const turbId = `wefik-turb-${uid}`
  const root = useRef<HTMLDivElement>(null)
  const turbEl = useRef<SVGFETurbulenceElement>(null)
  const dispEl = useRef<SVGFEDisplacementMapElement>(null)
  const animFrame = useRef<number>(0)
  const target = useRef({ x: 0, y: 0, scale: 0 })
  const current = useRef({ x: 0, y: 0, scale: 0 })
  const running = useRef(false)

  const lerp = (a: number, b: number, t: number) => a + (b - a) * t

  const animate = () => {
    const c = current.current
    const t = target.current
    c.x = lerp(c.x, t.x, 0.07)
    c.y = lerp(c.y, t.y, 0.07)
    c.scale = lerp(c.scale, t.scale, 0.09)
    if (turbEl.current) turbEl.current.setAttribute('baseFrequency', `${frequency + c.x * 0.0002} ${frequency + c.y * 0.0002}`)
    if (dispEl.current) dispEl.current.setAttribute('scale', String(c.scale * strength))
    const done = Math.abs(c.x - t.x) < 0.5 && Math.abs(c.y - t.y) < 0.5 && Math.abs(c.scale - t.scale) < 0.005
    if (!done) animFrame.current = requestAnimationFrame(animate)
    else running.current = false
  }

  const start = () => {
    if (!running.current) {
      running.current = true
      animFrame.current = requestAnimationFrame(animate)
    }
  }

  return (
    <>
      <style href="wefik-liquid-image" precedence="default">{css}</style>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <filter id={filterId} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
            <feTurbulence ref={turbEl} id={turbId} type="turbulence" baseFrequency={frequency} numOctaves={3} seed={5} result="noise" />
            <feDisplacementMap ref={dispEl} in="SourceGraphic" in2="noise" scale={0} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>
      <div
        {...props}
        ref={root}
        data-slot="liquid-image"
        className={cn('wefik-liquid', className)}
        style={{ touchAction: 'pan-y', ...style }}
        onPointerMove={(e) => {
          onPointerMove?.(e)
          const rect = root.current?.getBoundingClientRect()
          if (!rect) return
          target.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 100
          target.current.y = ((e.clientY - rect.top) / rect.height - 0.5) * 100
          target.current.scale = 1
          start()
        }}
        onPointerLeave={(e) => {
          target.current.scale = 0
          target.current.x = 0
          target.current.y = 0
          start()
          onPointerLeave?.(e)
        }}
      >
        <img
          src={src}
          alt={alt}
          draggable="false"
          style={{ filter: `url(#${filterId})` }}
        />
      </div>
    </>
  )
}
