'use client'

import { useRef, useState } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

const css = `
.wefik-flip { position: relative; cursor: pointer; }
.wefik-flip:focus { outline: none; }
.wefik-flip:focus-visible .wefik-flip-inner { box-shadow: 0 0 0 2px var(--flip-outline, currentColor); }
.wefik-flip-inner { position: relative; width: 100%; height: 100%; transform-style: preserve-3d; transition: transform var(--flip-dur, 0.6s) cubic-bezier(0.22, 1, 0.36, 1); border-radius: var(--flip-radius, 12px); }
.wefik-flip[data-flipped="true"] .wefik-flip-inner { transform: var(--flip-transform-flipped, rotateY(180deg)); }
.wefik-flip-face { position: absolute; inset: 0; backface-visibility: hidden; border-radius: inherit; overflow: hidden; }
.wefik-flip-back { transform: var(--flip-transform-back, rotateY(180deg)); }
@media (prefers-reduced-motion: reduce) { .wefik-flip-inner { transition: none; } }
`

export type FlipCardProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** Content rendered on the front face. */
  front: React.ReactNode
  /** Content rendered on the back face. */
  back: React.ReactNode
  /** Width of the card in px; set via CSS or a className if you prefer. */
  width?: number
  /** Height of the card in px. */
  height?: number
  /** Corner radius in px. */
  radius?: number
  /** Flip around the vertical axis ('y') or horizontal axis ('x'). */
  axis?: 'x' | 'y'
  /** Flip on hover too, not just click/Enter. Only under a fine pointer. */
  flipOnHover?: boolean
  /** Duration in ms. */
  duration?: number
  /** Controlled flipped state. */
  flipped?: boolean
  /** Called when the card is toggled. */
  onFlip?: (flipped: boolean) => void
}

export function FlipCard({
  front,
  back,
  width,
  height,
  radius = 12,
  axis = 'y',
  flipOnHover = false,
  duration = 600,
  flipped: controlledFlipped,
  onFlip,
  className,
  style,
  onKeyDown,
  onClick,
  onPointerEnter,
  onPointerLeave,
  ...props
}: FlipCardProps) {
  const motionSafe = useMotionSafe()
  const [internalFlipped, setInternalFlipped] = useState(false)
  const hovered = useRef(false)
  const isControlled = controlledFlipped !== undefined
  const flipped = isControlled ? controlledFlipped : internalFlipped

  const toggle = () => {
    const next = !flipped
    if (!isControlled) setInternalFlipped(next)
    onFlip?.(next)
  }

  const flipTransform = axis === 'x' ? 'rotateX(180deg)' : 'rotateY(180deg)'
  const backTransform = axis === 'x' ? 'rotateX(180deg)' : 'rotateY(180deg)'

  return (
    <>
      <style href="wefik-flip-card" precedence="default">{css}</style>
      <div
        {...props}
        data-slot="flip-card"
        data-flipped={flipped}
        role="button"
        tabIndex={0}
        aria-pressed={flipped}
        className={cn('wefik-flip', className)}
        style={{
          width: width,
          height: height,
          '--flip-radius': `${radius}px`,
          '--flip-dur': motionSafe ? `${duration}ms` : '0ms',
          '--flip-transform-flipped': flipTransform,
          '--flip-transform-back': backTransform,
          ...style,
        } as React.CSSProperties}
        onClick={(e) => { toggle(); onClick?.(e) }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle() }
          onKeyDown?.(e)
        }}
        onPointerEnter={(e) => {
          hovered.current = true
          if (flipOnHover && e.pointerType !== 'touch') { if (!isControlled) setInternalFlipped(true); onFlip?.(true) }
          onPointerEnter?.(e)
        }}
        onPointerLeave={(e) => {
          hovered.current = false
          if (flipOnHover && e.pointerType !== 'touch') { if (!isControlled) setInternalFlipped(false); onFlip?.(false) }
          onPointerLeave?.(e)
        }}
      >
        <div className="wefik-flip-inner">
          <div className="wefik-flip-face wefik-flip-front">{front}</div>
          <div className="wefik-flip-face wefik-flip-back">{back}</div>
        </div>
      </div>
    </>
  )
}
