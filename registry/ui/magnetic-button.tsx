'use client'

import { motion, useMotionValue, useSpring } from 'motion/react'
import { useEffect, useImperativeHandle, useRef } from 'react'
import { useFinePointer } from '@/hooks/wefik/use-fine-pointer'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'
import { springs } from '@/lib/wefik/springs'

type Point = { x: number; y: number }
type Box = { left: number; top: number; width: number; height: number }

/** How far the button should move for a pointer at `pointer`. `radius` is measured from the centre. */
export function magneticOffset(pointer: Point, rect: Box, strength: number, radius: number): Point {
  const dx = pointer.x - (rect.left + rect.width / 2)
  const dy = pointer.y - (rect.top + rect.height / 2)
  if (Math.hypot(dx, dy) > radius) return { x: 0, y: 0 }
  return { x: dx * strength, y: dy * strength }
}

// Motion gives these four handler names its own meaning, so the native ones are not offered.
type NativeButtonProps = Omit<React.ComponentProps<'button'>, 'onAnimationStart' | 'onDrag' | 'onDragStart' | 'onDragEnd'>

const variants = {
  solid: 'bg-[#a3e635] text-[#0a0a0a]',
  outline: 'border-2 border-[#65a30d] bg-transparent text-[#3f6212] dark:border-[#a3e635] dark:text-[#a3e635]',
  ghost: 'bg-[#a3e635]/15 text-[#3f6212] hover:bg-[#a3e635]/30 dark:text-[#a3e635]',
}
const sizes = { sm: 'px-4 py-2 text-xs', md: 'px-6 py-3 text-sm', lg: 'px-8 py-4 text-base' }

export type MagneticButtonProps = NativeButtonProps & {
  /** Share of the pointer distance the button travels. */
  strength?: number
  /** Distance from the centre, in pixels, at which the pull starts. */
  radius?: number
  /** How the button is filled. */
  variant?: keyof typeof variants
  size?: keyof typeof sizes
}

export function MagneticButton({
  strength = 0.35,
  radius = 120,
  variant = 'solid',
  size = 'md',
  className,
  disabled,
  type = 'button',
  style,
  ref,
  ...props
}: MagneticButtonProps) {
  const motionSafe = useMotionSafe()
  const finePointer = useFinePointer()
  const enabled = motionSafe && finePointer && !disabled

  const button = useRef<HTMLButtonElement>(null)
  useImperativeHandle(ref, () => button.current!, [])
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, springs.snap)
  const springY = useSpring(y, springs.snap)

  useEffect(() => {
    if (!enabled) return

    const home = () => {
      x.set(0)
      y.set(0)
    }
    const follow = (event: PointerEvent) => {
      if (!button.current || event.pointerType === 'touch') return
      // Measure where the button rests, not where it has moved to, or the pull would feed on itself.
      const moved = button.current.getBoundingClientRect()
      const rest = {
        left: moved.left - springX.get(),
        top: moved.top - springY.get(),
        width: moved.width,
        height: moved.height,
      }
      const offset = magneticOffset(
        { x: event.clientX, y: event.clientY },
        rest,
        strength,
        radius,
      )
      x.set(offset.x)
      y.set(offset.y)
    }

    window.addEventListener('pointermove', follow, { passive: true })
    window.addEventListener('blur', home)
    return () => {
      window.removeEventListener('pointermove', follow)
      window.removeEventListener('blur', home)
      // Jump, not spring: a user who just asked for less motion should not see a glide home.
      for (const value of [x, y, springX, springY]) value.jump(0)
    }
  }, [enabled, strength, radius, x, y, springX, springY])

  return (
    <motion.button
      {...props}
      ref={button}
      type={type}
      disabled={disabled}
      data-magnetic={enabled ? 'on' : 'off'}
      data-variant={variant}
      data-size={size}
      style={{ ...style, x: springX, y: springY }}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full font-medium',
        variants[variant],
        sizes[size],
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#65a30d]',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
    />
  )
}
