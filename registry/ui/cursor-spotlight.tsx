'use client'

import { useFinePointer } from '@/hooks/wefik/use-fine-pointer'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

export type CursorSpotlightProps = React.ComponentProps<'div'> & {
  /** Diameter of the light in pixels. */
  size?: number
  /** Any CSS colour. */
  color?: string
  /** 0 to 1. */
  intensity?: number
  /** Where the light has faded out, as a share of the size from 0 to 100. */
  falloff?: number
}

export function CursorSpotlight({ size = 400, color = '#a3e635', intensity = 0.25, falloff = 70, className, children, onPointerMove, ...props }: CursorSpotlightProps) {
  const finePointer = useFinePointer()
  const motionSafe = useMotionSafe()
  const follows = finePointer && motionSafe

  return (
    <div
      {...props}
      className={cn('relative isolate overflow-hidden', className)}
      onPointerMove={(event) => {
        // Written straight to CSS variables, so moving the mouse never re-renders React.
        if (follows && event.pointerType !== 'touch') {
          const box = event.currentTarget.getBoundingClientRect()
          event.currentTarget.style.setProperty('--spot-x', `${event.clientX - box.left}px`)
          event.currentTarget.style.setProperty('--spot-y', `${event.clientY - box.top}px`)
        }
        onPointerMove?.(event)
      }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          opacity: intensity,
          backgroundImage: `radial-gradient(${size}px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${color}, transparent ${falloff}%)`,
        }}
      />
      {children}
    </div>
  )
}
