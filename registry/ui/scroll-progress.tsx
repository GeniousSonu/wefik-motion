'use client'

import { useEffect, useRef } from 'react'
import { scrollOf } from '@/lib/wefik/wasp-scroll'
import { onFrame, prefersReducedMotion } from '@/lib/wefik/wasp'
import { cn } from '@/lib/utils'

type Position = 'top' | 'bottom' | 'ring'

export type ScrollProgressProps = {
  /** Where the bar or ring appears. */
  position?: Position
  /** Show the percentage value. */
  showPercent?: boolean
  /** Accent colour, any CSS colour string. */
  color?: string
  /** Thickness in pixels. */
  thickness?: number
  /** Ring diameter in pixels. */
  ringSize?: number
  className?: string
  style?: React.CSSProperties
}

/** A reading-progress indicator for the page. Use `position="ring"` for a floating ring counter. */
export function ScrollProgress({
  position = 'top',
  showPercent = false,
  color = 'currentColor',
  thickness = 3,
  ringSize = 56,
  className,
  style,
}: ScrollProgressProps) {
  const barRef = useRef<HTMLDivElement>(null)
  const circleRef = useRef<SVGCircleElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const reduced = prefersReducedMotion()

    const radius = ringSize / 2 - thickness - 2
    const circumference = 2 * Math.PI * radius

    const setProgress = (p: number) => {
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`
      if (circleRef.current) {
        circleRef.current.style.strokeDashoffset = `${circumference - p * circumference}`
      }
      if (labelRef.current) labelRef.current.textContent = `${Math.round(p * 100)}%`
    }

    const read = () => {
      const { position: pos, max } = scrollOf(window, 'y')
      setProgress(max > 0 ? pos / max : 0)
    }

    if (reduced) {
      // Jump straight to current state without animating
      read()
      window.addEventListener('scroll', read, { passive: true })
      return () => window.removeEventListener('scroll', read)
    }

    // Smooth: update on scroll event, then sync via frame loop for sub-pixel accuracy
    let dirty = false
    const onScroll = () => { dirty = true }
    const stop = onFrame(() => {
      if (!dirty) return
      dirty = false
      read()
    })
    window.addEventListener('scroll', onScroll, { passive: true })
    // Initial read
    read()

    return () => {
      stop()
      window.removeEventListener('scroll', onScroll)
    }
  }, [ringSize, thickness])

  if (position === 'ring') {
    const radius = ringSize / 2 - thickness - 2
    const circumference = 2 * Math.PI * radius
    const cx = ringSize / 2
    return (
      <div
        data-slot="scroll-progress"
        className={cn(
          'fixed bottom-6 right-6 z-50 flex items-center justify-center rounded-full bg-white/80 shadow-md backdrop-blur-sm dark:bg-neutral-900/80',
          className,
        )}
        style={{ width: ringSize, height: ringSize, ...style }}
        role="progressbar"
        aria-label="Reading progress"
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <svg width={ringSize} height={ringSize} className="absolute inset-0 -rotate-90" aria-hidden="true">
          <circle cx={cx} cy={cx} r={radius} fill="none" stroke="currentColor" strokeWidth={thickness} className="opacity-10" />
          <circle
            ref={circleRef}
            cx={cx}
            cy={cx}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={thickness}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference}
          />
        </svg>
        {showPercent && (
          <span ref={labelRef} className="text-xs font-medium tabular-nums text-neutral-700 dark:text-neutral-200">
            0%
          </span>
        )}
      </div>
    )
  }

  return (
    <div
      data-slot="scroll-progress"
      role="progressbar"
      aria-label="Reading progress"
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn(
        'pointer-events-none fixed left-0 z-50 w-full',
        position === 'top' ? 'top-0' : 'bottom-0',
        className,
      )}
      style={{ height: thickness, ...style }}
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left"
        style={{ background: color, transform: 'scaleX(0)', willChange: 'transform' }}
      />
      {showPercent && (
        <span
          ref={labelRef}
          className="absolute right-2 text-xs font-medium tabular-nums text-neutral-700 dark:text-neutral-200"
          style={{ top: thickness + 4 }}
        >
          0%
        </span>
      )}
    </div>
  )
}
