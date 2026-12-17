'use client'

import { animate, useMotionValue, type Transition } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { clamp, fromFraction, snapTo, toFraction } from '@/lib/wefik/range'
import { springs } from '@/lib/wefik/springs'

/** The props every slider shares. */
export type RangeProps = {
  min?: number
  max?: number
  step?: number
  /** Controlled value. Pair it with onValueChange. */
  value?: number
  /** Starting value when uncontrolled. Defaults to the middle. */
  defaultValue?: number
  onValueChange?: (value: number) => void
  disabled?: boolean
  /** Adds a hidden input, so the slider posts with a form. */
  name?: string
  /** How stiff the settling spring is, when the handle eases onto a value after a key or a let-go. Higher is snappier. */
  stiffness?: number
  /** How quickly the settling spring dies down. Lower wobbles more. */
  damping?: number
}

export type UseRangeOptions = RangeProps & {
  orientation?: 'horizontal' | 'vertical'
  /** Maps a pointer to 0..1 along the range. By default it follows the track's own axis, bottom to top when vertical. */
  fractionFrom?: (pointer: { clientX: number; clientY: number }, box: DOMRect) => number
  /** The raw 0..1 position while a pointer drags, then null when it lets go. */
  onScrub?: (fraction: number | null) => void
  /** How `position` eases onto the value when the pointer lets go or a key is pressed. */
  spring?: Transition
}

const noop = () => {}

/**
 * The shared behaviour of the sliders: a value that is controlled or not, pointer dragging, and the keys and ARIA of a slider.
 * Put `trackProps` on the area the pointer drags and `thumbProps` on the one element that takes focus.
 */
export function useRange({ min = 0, max = 100, step = 1, value, defaultValue, onValueChange, disabled, orientation = 'horizontal', fractionFrom, onScrub = noop, spring: base = springs.snap, stiffness, damping }: UseRangeOptions) {
  const spring = useMemo<Transition>(() => (stiffness === undefined && damping === undefined ? base : { type: 'spring', stiffness: stiffness ?? 500, damping: damping ?? 32 }), [base, stiffness, damping])
  const [own, setOwn] = useState(() => snapTo(defaultValue ?? (min + max) / 2, min, max, step))
  const [dragging, setDragging] = useState(false)
  const trackRef = useRef<HTMLDivElement>(null)
  const current = value === undefined ? own : snapTo(value, min, max, step)
  const vertical = orientation === 'vertical'
  const fraction = toFraction(current, min, max)

  // `position` is the value as a 0..1 motion value: exactly under the pointer while dragging, easing onto the value otherwise.
  const motionSafe = useMotionSafe()
  const position = useMotionValue(fraction)
  const scrubbing = useRef(false)
  useEffect(() => {
    if (scrubbing.current) return
    if (!motionSafe) {
      position.set(fraction)
      return
    }
    const run = animate(position, fraction, spring)
    return () => run.stop()
  }, [fraction, dragging, motionSafe, position, spring])

  const commit = (next: number) => {
    const snapped = snapTo(next, min, max, step)
    if (snapped === current) return
    if (value === undefined) setOwn(snapped)
    onValueChange?.(snapped)
  }

  const fractionAt = (pointer: { clientX: number; clientY: number }) => {
    const box = trackRef.current?.getBoundingClientRect()
    if (!box || !box.width || !box.height) return toFraction(current, min, max)
    if (fractionFrom) return clamp(fractionFrom(pointer, box), 0, 1)
    return clamp(vertical ? 1 - (pointer.clientY - box.top) / box.height : (pointer.clientX - box.left) / box.width, 0, 1)
  }

  const scrub = (pointer: { clientX: number; clientY: number }) => {
    const at = fractionAt(pointer)
    scrubbing.current = true
    position.stop()
    position.set(at)
    onScrub(at)
    commit(fromFraction(at, min, max, step))
  }

  const finish = () => {
    if (!dragging) return
    scrubbing.current = false
    setDragging(false)
    onScrub(null)
  }

  const trackProps = {
    ref: trackRef,
    onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
      if (disabled || (event.pointerType === 'mouse' && event.button !== 0)) return
      event.preventDefault()
      try {
        event.currentTarget.setPointerCapture(event.pointerId)
      } catch {
        // Capture is best effort: a drag that leaves the track still ends on pointer up.
      }
      setDragging(true)
      // Taking focus here lets the arrow keys carry on from the drag.
      const track = trackRef.current
      const thumb = track?.matches('[role=slider]') ? track : track?.querySelector<HTMLElement>('[role=slider]')
      thumb?.focus({ preventScroll: true })
      scrub(event)
    },
    onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
      if (dragging) scrub(event)
    },
    onPointerUp: finish,
    onPointerCancel: finish,
    onLostPointerCapture: finish,
    style: { touchAction: vertical ? 'pan-x' : 'pan-y' } as React.CSSProperties,
  }

  const thumbProps = {
    role: 'slider' as const,
    tabIndex: disabled ? -1 : 0,
    'aria-valuemin': min,
    'aria-valuemax': max,
    'aria-valuenow': current,
    'aria-orientation': orientation,
    'aria-disabled': disabled || undefined,
    'data-dragging': dragging || undefined,
    onKeyDown: (event: React.KeyboardEvent) => {
      if (disabled) return
      const size = step > 0 ? step : 1
      const big = Math.max(size, (max - min) / 10)
      const keys: Record<string, number> = {
        ArrowRight: current + size,
        ArrowUp: current + size,
        ArrowLeft: current - size,
        ArrowDown: current - size,
        PageUp: current + big,
        PageDown: current - big,
        Home: min,
        End: max,
      }
      if (!(event.key in keys)) return
      event.preventDefault()
      commit(keys[event.key])
    },
  }

  return { value: current, fraction, position, dragging, setValue: commit, trackProps, thumbProps }
}
