'use client'

import { useRef, useState, useCallback } from 'react'
import { useFinePointer } from '@/hooks/wefik/use-fine-pointer'
import { cn } from '@/lib/utils'

const css = `
.wefik-zoom { position: relative; overflow: hidden; display: inline-block; cursor: crosshair; }
.wefik-zoom:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
.wefik-zoom img { display: block; width: 100%; height: 100%; object-fit: cover; }
.wefik-zoom-lens { position: absolute; border-radius: 50%; overflow: hidden; box-shadow: 0 0 0 1.5px rgba(255,255,255,0.6), 0 4px 24px rgba(0,0,0,0.3); pointer-events: none; z-index: 10; transform: translate(-50%, -50%) scale(var(--zoom-enter, 0)); transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1); }
.wefik-zoom[data-active="true"] .wefik-zoom-lens { transform: translate(-50%, -50%) scale(1); }
.wefik-zoom-lens img { position: absolute; transform-origin: 0 0; width: var(--zoom-img-w); height: var(--zoom-img-h); }
@media (prefers-reduced-motion: reduce) { .wefik-zoom-lens { transition: none; } }
`

export type ZoomLensProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** URL of the image to magnify. */
  src: string
  alt?: string
  /** Diameter of the magnifying lens in px. */
  lensSize?: number
  /** Zoom factor (how many times bigger). */
  zoom?: number
}

export function ZoomLens({
  src,
  alt = '',
  lensSize = 150,
  zoom = 3,
  className,
  style,
  onPointerMove,
  onPointerEnter,
  onPointerLeave,
  onPointerDown,
  onPointerUp,
  ...props
}: ZoomLensProps) {
  const root = useRef<HTMLDivElement>(null)
  const img = useRef<HTMLImageElement>(null)
  const lensImg = useRef<HTMLImageElement>(null)
  const lensEl = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(false)
  const fine = useFinePointer()
  // For touch: show lens while pressed
  const touching = useRef(false)

  const move = useCallback(
    (cx: number, cy: number) => {
      const el = root.current
      const lens = lensEl.current
      const lImg = lensImg.current
      const srcImg = img.current
      if (!el || !lens || !lImg || !srcImg) return
      const rect = el.getBoundingClientRect()
      const x = cx - rect.left
      const y = cy - rect.top
      // Clamp so lens stays inside
      const lx = Math.max(0, Math.min(rect.width, x))
      const ly = Math.max(0, Math.min(rect.height, y))
      lens.style.left = `${lx}px`
      lens.style.top = `${ly}px`
      // Position the zoomed image inside the lens
      const natW = srcImg.naturalWidth || rect.width
      const natH = srcImg.naturalHeight || rect.height
      const scaleX = rect.width / natW
      const scaleY = rect.height / natH
      const imgW = natW * scaleX * zoom
      const imgH = natH * scaleY * zoom
      lImg.style.width = `${imgW}px`
      lImg.style.height = `${imgH}px`
      lImg.style.transform = `translate(${-(lx * zoom - lensSize / 2)}px, ${-(ly * zoom - lensSize / 2)}px)`
    },
    [zoom, lensSize],
  )

  return (
    <>
      <style href="wefik-zoom-lens" precedence="default">{css}</style>
      <div
        {...props}
        ref={root}
        data-slot="zoom-lens"
        data-active={active}
        tabIndex={0}
        className={cn('wefik-zoom', className)}
        style={style}
        onPointerMove={(e) => {
          move(e.clientX, e.clientY)
          onPointerMove?.(e)
        }}
        onPointerEnter={(e) => {
          if (e.pointerType !== 'touch') setActive(true)
          onPointerEnter?.(e)
        }}
        onPointerLeave={(e) => {
          if (e.pointerType !== 'touch') setActive(false)
          onPointerLeave?.(e)
        }}
        onPointerDown={(e) => {
          if (e.pointerType === 'touch') {
            touching.current = true
            setActive(true)
            move(e.clientX, e.clientY)
            root.current?.setPointerCapture(e.pointerId)
          }
          onPointerDown?.(e)
        }}
        onPointerUp={(e) => {
          if (e.pointerType === 'touch') {
            touching.current = false
            setActive(false)
          }
          onPointerUp?.(e)
        }}
        onFocus={(event) => (props.onFocus?.(event), setActive(fine))}
        onBlur={(event) => (props.onBlur?.(event), setActive(false))}
      >
        <img ref={img} src={src} alt={alt} draggable="false" />
        <div
          ref={lensEl}
          aria-hidden="true"
          className="wefik-zoom-lens"
          style={{ width: lensSize, height: lensSize, '--zoom-enter': '0' } as React.CSSProperties}
        >
          <img ref={lensImg} src={src} alt="" draggable="false" />
        </div>
      </div>
    </>
  )
}
