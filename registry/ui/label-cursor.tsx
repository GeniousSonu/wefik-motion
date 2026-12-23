'use client'

import { useEffect, useRef } from 'react'
import { useFinePointer } from '@/hooks/wefik/use-fine-pointer'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { set } from '@/lib/wefik/wasp'
import { chase } from '@/lib/wefik/wasp-physics'
import { cn } from '@/lib/utils'

export type LabelCursorProps = React.ComponentProps<'div'> & {
  /** Default label shown outside the marked areas. Empty hides the label. */
  defaultLabel?: string
  /** Offset from pointer tip in pixels. */
  offset?: [number, number]
  /** How closely it follows, from 0 (slow) to 1 (at once). */
  spring?: number
  /** Background colour of the pill. */
  background?: string
  /** Text colour. */
  textColor?: string
}

/** A small label beside the mouse or finger that says what the thing under it does. Mark things with data-cursor-label. */
export function LabelCursor({ defaultLabel = '', offset = [12, -8], spring = 0.25, background, textColor, className, style, children, ...props }: LabelCursorProps) {
  const fine = useFinePointer()
  const motionSafe = useMotionSafe()
  const host = useRef<HTMLDivElement>(null)
  const pill = useRef<HTMLSpanElement>(null)
  const [besideX, besideY] = offset

  useEffect(() => {
    const [box, mark] = [host.current, pill.current]
    if (!box || !mark) return
    const stiffness = 60 + spring * 1200
    const follow = chase(mark, { x: 0, y: 0 }, { stiffness, damping: 2 * Math.sqrt(stiffness) })
    const at = (event: PointerEvent) => {
      const { left, top } = box.getBoundingClientRect()
      return { x: event.clientX - left + besideX, y: event.clientY - top + besideY }
    }
    const say = (event: PointerEvent) => {
      const label = (event.target as Element).closest<HTMLElement>('[data-cursor-label]')?.dataset.cursorLabel ?? defaultLabel
      // The last words stay in it while it fades, so it does not shrink on the way out.
      if (label) mark.textContent = label
      mark.style.opacity = label ? '1' : '0'
    }
    const enter = (event: PointerEvent) => {
      follow.set(at(event))
      say(event)
    }
    const move = (event: PointerEvent) => {
      follow.to(at(event))
      say(event)
    }
    const leave = () => void (mark.style.opacity = '0')
    box.addEventListener('pointerenter', enter)
    box.addEventListener('pointermove', move, { passive: true })
    box.addEventListener('pointerleave', leave)
    return () => {
      box.removeEventListener('pointerenter', enter)
      box.removeEventListener('pointermove', move)
      box.removeEventListener('pointerleave', leave)
      follow.stop()
      set(mark, { x: 0, y: 0 })
    }
  }, [motionSafe, defaultLabel, spring, besideX, besideY])

  return (
    <div {...props} ref={host} style={{ cursor: fine && motionSafe ? 'none' : undefined, touchAction: 'pan-y', ...style }} className={cn('relative overflow-hidden', className)}>
      {motionSafe && (
        <span ref={pill} aria-hidden="true" className="wefik-label-pill pointer-events-none absolute top-0 left-0 z-50 rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide whitespace-nowrap opacity-0 transition-opacity duration-150" style={{ background: background || 'rgb(0 0 0 / 0.88)', color: textColor || '#fff' }}>
          {defaultLabel}
        </span>
      )}
      {children}
    </div>
  )
}
