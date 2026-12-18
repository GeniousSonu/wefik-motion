'use client'

import { useEffect } from 'react'
import { useFinePointer } from '@/hooks/wefik/use-fine-pointer'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

const styleId = 'wefik-cursor-spotlight-style'
// Registering the two variables lets the browser glide them, so the light trails the pointer instead of jumping to it.
const css = `
@property --spot-x { syntax: "<length-percentage>"; inherits: true; initial-value: 50%; }
@property --spot-y { syntax: "<length-percentage>"; inherits: true; initial-value: 50%; }
.wefik-spotlight { transition: --spot-x 0.3s cubic-bezier(0.22, 1, 0.36, 1), --spot-y 0.3s cubic-bezier(0.22, 1, 0.36, 1); }
@media (prefers-reduced-motion: reduce) { .wefik-spotlight { transition: none; } }
`

export type CursorSpotlightProps = React.ComponentProps<'div'> & {
  /** Diameter of the light in pixels. */
  size?: number
  /** Any CSS colour. The surrounding text colour when left out, so it is white on dark pages and black on light ones. */
  color?: string
  /** 0 to 1. */
  intensity?: number
  /** Where the light has faded out, as a share of the size from 0 to 100. */
  falloff?: number
  /** A pattern that is only visible under the light, as if the light were uncovering it. */
  pattern?: 'grid' | 'dots' | 'none'
}

/** The pattern is a mask over a few thin lines or dots, so the light appears to uncover it. */
const patterns = {
  grid: { image: 'linear-gradient(currentColor 1px, transparent 1px), linear-gradient(90deg, currentColor 1px, transparent 1px)', size: '32px 32px' },
  dots: { image: 'radial-gradient(currentColor 1.2px, transparent 1.6px)', size: '20px 20px' },
}

export function CursorSpotlight({ size = 260, color, intensity = 0.25, falloff = 70, pattern = 'grid', className, style, children, onPointerMove, onPointerLeave, ...props }: CursorSpotlightProps) {
  const finePointer = useFinePointer()
  const motionSafe = useMotionSafe()
  const follows = finePointer && motionSafe
  const reveal = pattern === 'none' ? null : patterns[pattern]
  const where = `${size}px circle at var(--spot-x, 50%) var(--spot-y, 50%)`

  useEffect(() => {
    if (document.getElementById(styleId)) return
    const element = document.createElement('style')
    element.id = styleId
    element.textContent = css
    document.head.appendChild(element)
  }, [])

  return (
    <div
      {...props}
      style={{ color, ...style }}
      className={cn('wefik-spotlight relative isolate overflow-hidden', className)}
      onPointerMove={(event) => {
        // Written straight to CSS variables, so moving the mouse never re-renders React.
        if (follows && event.pointerType !== 'touch') {
          const box = event.currentTarget.getBoundingClientRect()
          event.currentTarget.style.setProperty('--spot-x', `${event.clientX - box.left}px`)
          event.currentTarget.style.setProperty('--spot-y', `${event.clientY - box.top}px`)
        }
        onPointerMove?.(event)
      }}
      onPointerLeave={(event) => {
        // The light drifts back to the middle instead of freezing at the edge.
        event.currentTarget.style.removeProperty('--spot-x')
        event.currentTarget.style.removeProperty('--spot-y')
        onPointerLeave?.(event)
      }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          opacity: intensity,
          backgroundImage: `radial-gradient(${where}, ${color ?? 'currentColor'}, transparent ${falloff}%)`,
        }}
      />
      {reveal && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            opacity: Math.min(1, intensity * 1.6),
            backgroundImage: reveal.image,
            backgroundSize: reveal.size,
            WebkitMaskImage: `radial-gradient(${where}, #000, transparent ${falloff}%)`,
            maskImage: `radial-gradient(${where}, #000, transparent ${falloff}%)`,
          }}
        />
      )}
      {children}
    </div>
  )
}
