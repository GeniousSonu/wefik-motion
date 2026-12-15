'use client'

import { useCallback, useRef, useState } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { useRafLoop } from '@/hooks/wefik/use-raf-loop'
import { cn } from '@/lib/utils'

type FormatOptions = {
  format?: Intl.NumberFormatOptions
  locale?: string
  prefix?: string
  suffix?: string
  /** Digits after the point. */
  decimals?: number
}

export function formatCount(value: number, { format, locale = 'en-US', prefix = '', suffix = '', decimals = 0 }: FormatOptions): string {
  // Intl throws if the smallest number of places exceeds the largest, so the caller's choice moves both.
  const most = format?.maximumFractionDigits ?? Math.max(decimals, format?.minimumFractionDigits ?? 0)
  const least = Math.min(format?.minimumFractionDigits ?? decimals, most)
  const number = new Intl.NumberFormat(locale, { ...format, minimumFractionDigits: least, maximumFractionDigits: most })
  return `${prefix}${number.format(Number.isFinite(value) ? value : 0)}${suffix}`
}

export type AnimatedCounterProps = Omit<React.ComponentProps<'span'>, 'children' | 'ref' | 'prefix'> &
  FormatOptions & {
    value: number
    /** Where the first count starts. */
    from?: number
    /** Seconds. */
    duration?: number
  }

export function AnimatedCounter({
  value,
  from = 0,
  duration = 1.2,
  format,
  locale,
  prefix,
  suffix,
  decimals,
  className,
  ...props
}: AnimatedCounterProps) {
  const target = Number.isFinite(value) ? value : 0
  const element = useRef<HTMLSpanElement>(null)
  const motionSafe = useMotionSafe()
  const onScreen = useOnScreen(element)
  const [current, setCurrent] = useState<number | null>(null)
  const run = useRef<{ from: number; to: number; time: number } | null>(null)

  const tick = useCallback(
    (time: number) => {
      if (run.current?.to !== target) run.current = { from: current ?? from, to: target, time }
      const progress = Math.min(1, (time - run.current.time) / Math.max(duration * 1000, 1))
      const eased = 1 - (1 - progress) ** 3
      setCurrent(progress === 1 ? target : run.current.from + (target - run.current.from) * eased)
    },
    [target, current, from, duration],
  )
  useRafLoop(tick, motionSafe && onScreen && current !== target)

  const options = {
    format,
    locale,
    prefix,
    suffix,
    decimals: decimals ?? Math.min(String(target).split('.')[1]?.length ?? 0, 3),
  }

  return (
    <span {...props} ref={element} className={cn('tabular-nums', className)}>
      <span className="sr-only">{formatCount(target, options)}</span>
      <span aria-hidden="true">{formatCount(motionSafe ? (current ?? from) : target, options)}</span>
    </span>
  )
}
