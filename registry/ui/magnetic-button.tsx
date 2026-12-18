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

// Black on light pages and white on dark ones until a colour is given.
const variants = {
  solid: 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900',
  outline: 'border-2 border-neutral-900 bg-transparent text-neutral-900 dark:border-white dark:text-white',
  ghost: 'bg-neutral-900/10 text-neutral-900 hover:bg-neutral-900/20 dark:bg-white/10 dark:text-white dark:hover:bg-white/20',
}
const sizes = { sm: 'px-4 py-2 text-xs', md: 'px-6 py-3 text-sm', lg: 'px-8 py-4 text-base' }
const shapes = { pill: 'rounded-full', rounded: 'rounded-xl', square: 'rounded-none' }
const shadows = { none: '', soft: 'shadow-lg shadow-black/20', strong: 'shadow-xl shadow-black/40' }
const weights = { normal: 'font-normal', medium: 'font-medium', semibold: 'font-semibold', bold: 'font-bold' }

/** Black or white, whichever reads better on `hex`; undefined when `hex` is not a colour. */
function readableOn(hex: string): string | undefined {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim())
  if (!match) return undefined
  const full = match[1].length === 3 ? [...match[1]].map((digit) => digit + digit).join('') : match[1]
  const [r, g, b] = [0, 2, 4].map((at) => parseInt(full.slice(at, at + 2), 16) / 255)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.55 ? '#0a0a0a' : '#ffffff'
}

/** Inline colours for a chosen `color`; they win over the black and white defaults. */
function tint(variant: keyof typeof variants, color?: string, textColor?: string): React.CSSProperties {
  if (!color) return textColor ? { color: textColor } : {}
  if (variant === 'solid') return { backgroundColor: color, color: textColor || readableOn(color) }
  if (variant === 'outline') return { borderColor: color, color: textColor || color }
  return { backgroundColor: `color-mix(in srgb, ${color} 15%, transparent)`, color: textColor || color }
}

export type MagneticButtonProps = NativeButtonProps & {
  /** Share of the pointer distance the button travels. */
  strength?: number
  /** Distance from the centre, in pixels, at which the pull starts. */
  radius?: number
  /** How the button is filled. */
  variant?: keyof typeof variants
  size?: keyof typeof sizes
  /** Corner style. */
  shape?: keyof typeof shapes
  /** Fill, border or tint colour, as a hex value. Black or white when left out. */
  color?: string
  /** Label colour. Chosen for contrast with `color` when left out. */
  textColor?: string
  /** Drop shadow under the button. */
  shadow?: keyof typeof shadows
  /** Label weight. */
  weight?: keyof typeof weights
}

export function MagneticButton({
  strength = 0.35,
  radius = 120,
  variant = 'solid',
  size = 'md',
  shape = 'pill',
  color,
  textColor,
  shadow = 'none',
  weight = 'medium',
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
      data-shape={shape}
      style={{ ...tint(variant, color, textColor), ...style, x: springX, y: springY }}
      className={cn(
        'inline-flex items-center justify-center gap-2',
        shapes[shape],
        weights[weight],
        shadows[shadow],
        variants[variant],
        sizes[size],
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-neutral-400',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
    />
  )
}
