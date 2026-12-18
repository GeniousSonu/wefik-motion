'use client'

import { useEffect, useRef } from 'react'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'

const styleId = 'wefik-cube-loader-style'
const css = `
@keyframes wefik-cube-spin { from { transform: rotate3d(1, 1, 0, 0deg) scale(1); } 50% { transform: rotate3d(1, 1, 0, 180deg) scale(0.9); } to { transform: rotate3d(1, 1, 0, 360deg) scale(1); } }
@keyframes wefik-cube-spin-back { from { transform: rotate3d(0, 1, 1, 360deg); } to { transform: rotate3d(0, 1, 1, 0deg); } }
.wefik-cube, .wefik-cube-core { position: absolute; inset: 0; transform-style: preserve-3d; }
.wefik-cube { animation: wefik-cube-spin calc(5s / var(--k, 1)) ease-in-out infinite; }
.wefik-cube-core { inset: 32%; animation: wefik-cube-spin-back calc(3s / var(--k, 1)) linear infinite; }
.wefik-cube-face { position: absolute; inset: 0; border: 2px solid currentColor; border-radius: 3px; background: color-mix(in srgb, currentColor 7%, transparent); }
.wefik-cube-core .wefik-cube-face { border-width: 0; background: color-mix(in srgb, currentColor 55%, transparent); }
.wefik-cube-face:nth-child(1) { transform: translateZ(var(--h)); }
.wefik-cube-face:nth-child(2) { transform: rotateY(90deg) translateZ(var(--h)); }
.wefik-cube-face:nth-child(3) { transform: rotateY(180deg) translateZ(var(--h)); }
.wefik-cube-face:nth-child(4) { transform: rotateY(-90deg) translateZ(var(--h)); }
.wefik-cube-face:nth-child(5) { transform: rotateX(90deg) translateZ(var(--h)); }
.wefik-cube-face:nth-child(6) { transform: rotateX(-90deg) translateZ(var(--h)); }
.wefik-cube-scene[data-active="false"] * { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce) { .wefik-cube, .wefik-cube-core { animation: none; transform: rotate3d(1, 1, 0, 35deg); } }
`

export type CubeLoaderProps = Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> & {
  /** Width and height in pixels. */
  size?: number
  /** Colour of the edges and the core, as a hex value. The surrounding text colour when left out. */
  color?: string
  /** 1 is the default pace; 2 is twice as fast. */
  speed?: number
  /** Show the solid cube that spins the other way inside. */
  core?: boolean
  /** What a screen reader says. */
  label?: string
}

const faces = [0, 1, 2, 3, 4, 5]

export function CubeLoader({ size = 80, color, speed = 1, core = true, label = 'Loading', className, style, ...props }: CubeLoaderProps) {
  const element = useRef<HTMLSpanElement>(null)
  const onScreen = useOnScreen(element)

  useEffect(() => {
    if (document.getElementById(styleId)) return
    const element = document.createElement('style')
    element.id = styleId
    element.textContent = css
    document.head.appendChild(element)
  }, [])

  return (
    <span
      {...props}
      ref={element}
      role="status"
      aria-label={label}
      data-slot="cube-loader"
      data-active={onScreen}
      // The cube is drawn at 60% so its corners stay inside the box as it turns.
      style={{ width: size, height: size, color, perspective: size * 5, '--k': speed, ...style } as React.CSSProperties}
      className={cn('wefik-cube-scene relative inline-block', className)}
    >
      <span aria-hidden="true" className="wefik-cube" style={{ inset: '20%', '--h': `${size * 0.3}px` } as React.CSSProperties}>
        {faces.map((face) => (
          <span key={face} className="wefik-cube-face" />
        ))}
        {core && (
          <span className="wefik-cube-core" style={{ '--h': `${size * 0.3 * 0.36}px` } as React.CSSProperties}>
            {faces.map((face) => (
              <span key={face} className="wefik-cube-face" />
            ))}
          </span>
        )}
      </span>
    </span>
  )
}
