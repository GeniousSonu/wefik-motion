'use client'

import { useRef } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

export type ClickFloatProps = React.ComponentProps<'div'> & {
  /** Font size of each symbol in pixels. */
  size?: number
  /** How long a click animates, in milliseconds. */
  duration?: number
  /** Symbols separated by spaces. One is picked at random for each click. */
  symbols?: string
  /** How far a symbol floats up, in pixels. */
  rise?: number
  /** Any CSS colour for text symbols. Emoji keep their own colours. */
  color?: string
}

export function ClickFloat({ size = 28, duration = 1400, symbols = '❤️ ✨ 🎉 🔥', rise = 140, color, className, style, children, onPointerDown, ...props }: ClickFloatProps) {
  const layer = useRef<HTMLSpanElement>(null)
  const motionSafe = useMotionSafe()

  return (
    <div
      {...props}
      style={{ color, ...style }}
      className={cn('relative isolate overflow-hidden', className)}
      onPointerDown={(event) => {
        onPointerDown?.(event)
        const host = layer.current
        const choices = symbols.split(/\s+/).filter(Boolean)
        if (!host || !motionSafe || !choices.length || (event.pointerType === 'mouse' && event.button !== 0)) return
        const box = event.currentTarget.getBoundingClientRect()
        const symbol = document.createElement('span')
        symbol.textContent = choices[Math.floor(Math.random() * choices.length)]
        symbol.style.cssText = `position:absolute;left:${event.clientX - box.left}px;top:${event.clientY - box.top}px;font-size:${size}px;line-height:1;pointer-events:none;user-select:none;will-change:transform`
        host.appendChild(symbol)
        const drift = (Math.random() - 0.5) * 60
        const turn = (Math.random() - 0.5) * 30
        const animation = symbol.animate(
          [
            { transform: 'translate(-50%, -50%) scale(0.3) rotate(0deg)', opacity: 0, offset: 0 },
            { transform: `translate(calc(-50% + ${drift * 0.3}px), calc(-50% - ${rise * 0.2}px)) scale(1.25) rotate(${turn * 0.4}deg)`, opacity: 1, offset: 0.2 },
            { transform: `translate(calc(-50% + ${drift}px), calc(-50% - ${rise}px)) scale(0.9) rotate(${turn}deg)`, opacity: 0, offset: 1 },
          ],
          { duration, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
        )
        animation.onfinish = () => symbol.remove()
      }}
    >
      <span ref={layer} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10" />
      {children}
    </div>
  )
}
