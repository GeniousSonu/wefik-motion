'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { animate, type Playable } from '@/lib/wefik/wasp'

const themes = {
  danger: 'bg-red-100 text-red-900 [--hold:#b91c1c] dark:bg-red-950 dark:text-red-100',
  neutral: 'bg-neutral-200 text-neutral-900 [--hold:#171717] dark:bg-neutral-800 dark:text-white dark:[--hold:#404040]',
}
const sizes = { sm: 'h-9 px-4 text-xs', md: 'h-11 px-6 text-sm', lg: 'h-13 px-8 text-base' }

export type HoldButtonProps = Omit<React.ComponentProps<'button'>, 'children'> & {
  /** Called once the button has been held for long enough. */
  onConfirm?: () => void
  /** Milliseconds it has to be held. */
  holdDuration?: number
  label?: string
  holdingLabel?: string
  confirmedLabel?: string
  /** Milliseconds the result is shown before the button is ready again. */
  resetAfter?: number
  theme?: keyof typeof themes
  size?: keyof typeof sizes
}

export function HoldButton({ onConfirm, holdDuration = 1200, label = 'Hold to delete', holdingLabel = 'Keep holding', confirmedLabel = 'Deleted', resetAfter = 1800, theme = 'danger', size = 'md', type = 'button', className, ...props }: HoldButtonProps) {
  const fill = useRef<HTMLSpanElement>(null)
  const motion = useRef<Playable | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [state, setState] = useState<'idle' | 'holding' | 'confirmed'>('idle')

  useEffect(
    () => () => {
      motion.current?.stop()
      clearTimeout(timer.current)
    },
    [],
  )

  // The filling is the timer here, so it runs with reduced motion as well: it says how long is left.
  const press = () => {
    if (state !== 'idle' || props.disabled) return
    setState('holding')
    motion.current?.stop()
    motion.current = animate(
      fill.current,
      { clipPath: ['inset(0% 100% 0% 0%)', 'inset(0% 0% 0% 0%)'] },
      {
        duration: holdDuration / 1000,
        ease: 'linear',
        essential: true,
        onComplete: () => {
          setState('confirmed')
          onConfirm?.()
          timer.current = setTimeout(() => {
            motion.current?.speed(3).reverse()
            setState('idle')
          }, resetAfter)
        },
      },
    )
  }
  const letGo = () => {
    if (state !== 'holding') return
    motion.current?.speed(3).reverse()
    setState('idle')
  }
  const isPress = (event: React.KeyboardEvent) => event.key === ' ' || event.key === 'Enter'
  const text = { idle: label, holding: holdingLabel, confirmed: confirmedLabel }[state]
  const face = 'flex items-center justify-center gap-2 [grid-area:1/1]'

  return (
    <button
      {...props}
      type={type}
      data-slot="hold-button"
      data-state={state}
      onPointerDown={(event) => {
        props.onPointerDown?.(event)
        if (!event.button) press()
      }}
      onPointerUp={(event) => (props.onPointerUp?.(event), letGo())}
      onPointerLeave={(event) => (props.onPointerLeave?.(event), letGo())}
      onPointerCancel={(event) => (props.onPointerCancel?.(event), letGo())}
      onContextMenu={(event) => {
        props.onContextMenu?.(event)
        // A long press on a touch screen would open the menu halfway through.
        if (state === 'holding') event.preventDefault()
      }}
      onKeyDown={(event) => {
        props.onKeyDown?.(event)
        // A held key repeats; only the first press counts.
        if (isPress(event) && !event.repeat) press()
      }}
      onKeyUp={(event) => {
        props.onKeyUp?.(event)
        if (isPress(event)) letGo()
      }}
      onBlur={(event) => (props.onBlur?.(event), letGo())}
      className={cn('relative grid touch-manipulation overflow-hidden rounded-full font-medium whitespace-nowrap outline-offset-4 transition-[scale] select-none data-[state=holding]:scale-[0.97] disabled:pointer-events-none disabled:opacity-45 motion-reduce:transition-none', themes[theme], sizes[size], className)}
    >
      <span className={face}>{text}</span>
      {/* The same words in white, on the colour that fills in from the left. */}
      <span ref={fill} aria-hidden="true" className={cn(face, 'absolute inset-0 bg-(--hold) text-white')} style={{ clipPath: 'inset(0% 100% 0% 0%)' }}>
        {text}
      </span>
      <span role="status" className="sr-only">
        {state === 'confirmed' ? confirmedLabel : ''}
      </span>
    </button>
  )
}
