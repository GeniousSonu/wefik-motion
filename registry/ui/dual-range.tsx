'use client'

import { useRef, useState } from 'react'
import { clamp, fromFraction, snapTo, toFraction } from '@/lib/wefik/range'
import { cn } from '@/lib/utils'

const EDGE = 12 // from the track's end to the middle of a thumb at that end, in pixels
const at = (fraction: number) => `calc(${EDGE}px + (100% - ${EDGE * 2}px) * ${fraction})`

export type DualRangeProps = Omit<React.ComponentProps<'div'>, 'defaultValue' | 'onChange'> & {
  min?: number
  max?: number
  step?: number
  /** The low and high ends. Pair it with onValueChange. */
  value?: [number, number]
  /** Starting ends when uncontrolled. Defaults to the middle half. */
  defaultValue?: [number, number]
  onValueChange?: (value: [number, number]) => void
  /** The closest the two ends may come. */
  minGap?: number
  disabled?: boolean
  /** What the two thumbs are called to a screen reader, as "<label> minimum" and "<label> maximum". */
  label?: string
  /** Shown after each number in the bubbles. */
  unit?: string
}

/** Two thumbs on one track. The span between them glows; a bubble over each thumb shows its number while you hold it. */
export function DualRange({ min = 0, max = 100, step = 1, value, defaultValue, onValueChange, minGap = 0, disabled, label = 'Range', unit = '', className, ...props }: DualRangeProps) {
  const gap = Math.max(0, minGap)
  const tidy = ([a, b]: [number, number]): [number, number] => {
    const low = clamp(snapTo(a, min, max, step), min, max - gap)
    return [low, clamp(snapTo(b, min, max, step), low + gap, max)]
  }
  const [own, setOwn] = useState(() => tidy(defaultValue ?? [min + (max - min) * 0.25, min + (max - min) * 0.75]))
  const [active, setActive] = useState<0 | 1 | null>(null)
  const track = useRef<HTMLDivElement>(null)
  const pair = value ? tidy(value) : own
  const [low, high] = pair

  const set = (index: 0 | 1, next: number) => {
    const snapped = snapTo(next, min, max, step)
    const result: [number, number] = index === 0 ? [clamp(snapped, min, high - gap), high] : [low, clamp(snapped, low + gap, max)]
    if (result[0] === low && result[1] === high) return
    if (!value) setOwn(result)
    onValueChange?.(result)
  }
  const at01 = (pointer: { clientX: number }) => {
    const box = track.current?.getBoundingClientRect()
    return box && box.width > EDGE * 2 ? clamp((pointer.clientX - box.left - EDGE) / (box.width - EDGE * 2), 0, 1) : 0
  }

  const pointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || (event.pointerType === 'mouse' && event.button !== 0)) return
    event.preventDefault()
    const f = at01(event)
    const lowF = toFraction(low, min, max)
    const highF = toFraction(high, min, max)
    // The nearer thumb moves; when both sit together, the side the pointer is on decides.
    const index = Math.abs(f - lowF) === Math.abs(f - highF) ? (f > lowF ? 1 : 0) : Math.abs(f - lowF) < Math.abs(f - highF) ? 0 : 1
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      // Capture is best effort.
    }
    setActive(index)
    event.currentTarget.querySelectorAll<HTMLElement>('[role=slider]')[index]?.focus({ preventScroll: true })
    set(index, fromFraction(f, min, max, step))
  }
  const pointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (active !== null) set(active, fromFraction(at01(event), min, max, step))
  }

  const keyDown = (index: 0 | 1) => (event: React.KeyboardEvent) => {
    if (disabled) return
    const current = index === 0 ? low : high
    const big = Math.max(step, (max - min) / 10)
    const keys: Record<string, number> = { ArrowRight: current + step, ArrowUp: current + step, ArrowLeft: current - step, ArrowDown: current - step, PageUp: current + big, PageDown: current - big, Home: min, End: max }
    if (!(event.key in keys)) return
    event.preventDefault()
    set(index, keys[event.key])
  }

  const thumb = (index: 0 | 1, current: number) => (
    <div
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label={`${label} ${index === 0 ? 'minimum' : 'maximum'}`}
      aria-valuemin={index === 0 ? min : low + gap}
      aria-valuemax={index === 0 ? high - gap : max}
      aria-valuenow={current}
      aria-orientation="horizontal"
      aria-disabled={disabled || undefined}
      data-active={active === index || undefined}
      onKeyDown={keyDown(index)}
      onFocus={() => setActive((was) => was ?? null)}
      style={{ left: at(toFraction(current, min, max)) }}
      className={cn(
        'group/thumb absolute top-1/2 size-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_1px_4px_rgba(0,0,0,0.4)] outline-none ring-2 ring-[#65a30d] transition-transform duration-150 focus-visible:ring-4 motion-reduce:transition-none dark:ring-[#a3e635]',
        active === index ? 'z-20 scale-110' : 'z-10',
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded-md bg-zinc-900 px-2 py-1 font-mono text-xs tabular-nums text-white opacity-0 transition-opacity duration-100 group-focus-visible/thumb:opacity-100 group-data-[active]/thumb:opacity-100 dark:bg-white dark:text-zinc-900"
      >
        {current}
        {unit}
      </span>
    </div>
  )

  return (
    <div {...props} data-slot="dual-range" className={cn('w-full min-w-48 select-none py-3', disabled && 'opacity-50', className)}>
      <div
        ref={track}
        onPointerDown={pointerDown}
        onPointerMove={pointerMove}
        onPointerUp={() => setActive(null)}
        onPointerCancel={() => setActive(null)}
        onLostPointerCapture={() => setActive(null)}
        style={{ touchAction: 'pan-y' }}
        className={cn('relative h-6 w-full', disabled ? 'cursor-not-allowed' : 'cursor-pointer')}
      >
        <div aria-hidden="true" className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 rounded-full bg-zinc-200 dark:bg-zinc-800" />
        <div
          aria-hidden="true"
          style={{ left: at(toFraction(low, min, max)), right: at(1 - toFraction(high, min, max)) }}
          className="absolute top-1/2 h-2 -translate-y-1/2 rounded-full bg-[#84cc16] shadow-[0_0_14px_2px_rgba(132,204,22,0.55)] dark:bg-[#a3e635] dark:shadow-[0_0_16px_2px_rgba(163,230,53,0.5)]"
        />
        {thumb(0, low)}
        {thumb(1, high)}
      </div>
    </div>
  )
}
