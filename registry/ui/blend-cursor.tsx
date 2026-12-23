'use client'

import { useEffect, useRef } from 'react'
import { useFinePointer } from '@/hooks/wefik/use-fine-pointer'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { set } from '@/lib/wefik/wasp'
import { chase } from '@/lib/wefik/wasp-physics'
import { cn } from '@/lib/utils'

export type BlendCursorProps = React.ComponentProps<'div'> & {
  /** Diameter of the disc in pixels. */
  size?: number
  /** Grows to this size over a link or button. */
  hoverSize?: number
  /** Mix-blend-mode. */
  blendMode?: React.CSSProperties['mixBlendMode']
  /** Colour of the disc. */
  color?: string
  /** Smooth follow spring, from 0 (slow) to 1 (at once). */
  spring?: number
}

/** A disc that follows the mouse or a finger and inverts what it passes over. */
export function BlendCursor({ size = 32, hoverSize = 60, blendMode = 'difference', color = '#fff', spring = 0.2, className, style, children, ...props }: BlendCursorProps) {
  const fine = useFinePointer()
  const motionSafe = useMotionSafe()
  const host = useRef<HTMLDivElement>(null)
  const disc = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const [box, mark] = [host.current, disc.current]
    if (!box || !mark) return
    // Rests by itself as soon as it has caught up, so nothing runs while the pointer is still or away.
    const stiffness = 60 + spring * 1200
    const follow = chase(mark, { x: 0, y: 0, scale: 1 }, { stiffness, damping: 2 * Math.sqrt(stiffness) })
    const at = (event: PointerEvent) => {
      const { left, top } = box.getBoundingClientRect()
      return { x: event.clientX - left - size / 2, y: event.clientY - top - size / 2 }
    }
    const enter = (event: PointerEvent) => {
      follow.set(at(event))
      mark.style.opacity = '1'
    }
    const move = (event: PointerEvent) => follow.to({ ...at(event), scale: (event.target as Element).closest('a, button, [role="button"], [tabindex]') ? hoverSize / size : 1 })
    const leave = () => void (mark.style.opacity = '0')
    box.addEventListener('pointerenter', enter)
    box.addEventListener('pointermove', move, { passive: true })
    box.addEventListener('pointerleave', leave)
    return () => {
      box.removeEventListener('pointerenter', enter)
      box.removeEventListener('pointermove', move)
      box.removeEventListener('pointerleave', leave)
      follow.stop()
      set(mark, { x: 0, y: 0, scale: 1 })
    }
  }, [motionSafe, spring, size, hoverSize])

  return (
    // Sideways strokes of a finger move the disc; up and down still scrolls the page.
    <div {...props} ref={host} style={{ cursor: fine && motionSafe ? 'none' : undefined, touchAction: 'pan-y', ...style }} className={cn('relative overflow-hidden', className)}>
      {motionSafe && <span ref={disc} aria-hidden="true" className="wefik-blend-disc pointer-events-none absolute top-0 left-0 z-50 rounded-full opacity-0 transition-opacity duration-200" style={{ width: size, height: size, background: color, mixBlendMode: blendMode }} />}
      {children}
    </div>
  )
}
