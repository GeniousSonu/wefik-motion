'use client'

import { useFinePointer } from '@/hooks/wefik/use-fine-pointer'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

const clamp = (value: number) => Math.min(1, Math.max(0, value))

/** Angles in degrees for a pointer at (px, py) inside a box. */
export function tiltFor(px: number, py: number, width: number, height: number, max: number) {
  if (!width || !height) return { rotateX: 0, rotateY: 0 }
  const x = clamp(px / width) - 0.5
  const y = clamp(py / height) - 0.5
  return { rotateX: 0 - y * 2 * max, rotateY: x * 2 * max }
}

export type TiltCardProps = React.ComponentProps<'div'> & {
  /** Largest angle in degrees. */
  maxTilt?: number
  /** Size while hovered. */
  scale?: number
  /** A highlight that follows the pointer. */
  glare?: boolean
  /** Distance of the viewer in pixels. Smaller is more dramatic. */
  perspective?: number
  /** Brightness of the glare, 0 to 1. */
  glareIntensity?: number
}

export function TiltCard({ maxTilt = 10, scale = 1.02, glare = true, perspective = 900, glareIntensity = 0.18, className, children, onPointerMove, onPointerLeave, ...props }: TiltCardProps) {
  const finePointer = useFinePointer()
  const motionSafe = useMotionSafe()
  const tilts = finePointer && motionSafe

  return (
    <div
      {...props}
      className={cn('group relative overflow-hidden rounded-2xl transition-transform duration-150 will-change-transform', className)}
      onPointerMove={(event) => {
        if (tilts && event.pointerType !== 'touch') {
          const card = event.currentTarget
          const box = card.getBoundingClientRect()
          const px = event.clientX - box.left
          const py = event.clientY - box.top
          const { rotateX, rotateY } = tiltFor(px, py, box.width, box.height, maxTilt)
          card.style.transform = `perspective(${perspective}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${scale})`
          card.style.setProperty('--glare-x', `${px}px`)
          card.style.setProperty('--glare-y', `${py}px`)
        }
        onPointerMove?.(event)
      }}
      onPointerLeave={(event) => {
        event.currentTarget.style.transform = ''
        onPointerLeave?.(event)
      }}
    >
      {children}
      {glare && tilts && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity group-hover:opacity-100"
          style={{ backgroundImage: `radial-gradient(240px circle at var(--glare-x, 50%) var(--glare-y, 50%), rgb(255 255 255 / ${glareIntensity}), transparent 70%)` }}
        />
      )}
    </div>
  )
}
