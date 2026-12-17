'use client'

import { useMemo, useRef, useState } from 'react'
import { clamp, colorVars, formatValue, fromFraction, seededNoise, snapTo, toFraction, type RangeColors } from '@/lib/wefik/range'
import { cn } from '@/lib/utils'

export type DualRangeProps = Omit<React.ComponentProps<'div'>, 'defaultValue' | 'onChange'> &
  RangeColors & {
  /** The look: a dark recessed pill with chrome knobs and a glossy bar, or a plain thin track. */
  variant?: 'chrome' | 'plain'
  /** Where the bar's gradient ends. The bar starts at the accent colour. Chrome only. */
  accentTo?: string
  /** How many tiny bubbles rise through the bar. Chrome only. */
  sparkles?: number
  /** Keep the chrome look grey until you hover or focus it, then fade the colour in. Chrome only. */
  colorOnHover?: boolean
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
  /** Shown before each number. */
  prefix?: string
  /** How many digits follow the decimal point. */
  decimals?: number
  /** When the bubbles show: while you hold a handle, always, or never. */
  bubbles?: 'drag' | 'always' | 'never'
  /** Which side of the track the bubbles sit on. */
  bubblePlacement?: 'top' | 'bottom'
  /** The bar's thickness, in pixels. Chrome is 26 by default, plain is 8. */
  trackHeight?: number
  /** The handles' size, in pixels. Chrome is 36 by default, plain is 24. */
  thumbSize?: number
  /** The handles' shape. */
  thumbShape?: 'circle' | 'square' | 'pill'
  /** Marks along the track: how many, from 0 to 50. */
  ticks?: number
  /** A soft light around the span between the handles, in pixels. 0 for none. Chrome is 16 by default, plain is 14. */
  glow?: number
  /** Write the lowest and highest value at the ends: inside the pill for chrome, under the track for plain. Chrome shows them by default. */
  showEnds?: boolean
}

/** Two thumbs on one track. The span between them glows; a bubble over each thumb shows its number while you hold it. */
export function DualRange({
  min = 0,
  max = 100,
  step = 1,
  value,
  defaultValue,
  onValueChange,
  minGap = 0,
  disabled,
  label = 'Range',
  unit = '',
  prefix = '',
  decimals = 0,
  bubbles = 'drag',
  bubblePlacement = 'top',
  variant = 'chrome',
  accentTo = '#d962ff',
  sparkles = 24,
  colorOnHover = true,
  trackHeight: barHeight,
  thumbSize: knobSize,
  thumbShape = 'circle',
  ticks = 0,
  glow: glowProp,
  showEnds: endsProp,
  accent,
  trackColor,
  thumbColor,
  className,
  style,
  ...props
}: DualRangeProps) {
  const chrome = variant === 'chrome'
  const thumbSize = knobSize ?? (chrome ? 28 : 24)
  const trackHeight = barHeight ?? (chrome ? thumbSize : 8)
  const glow = glowProp ?? (chrome ? 16 : 14)
  const showEnds = endsProp ?? chrome
  const from = accent ?? (chrome ? '#182552' : undefined)
  const stars = useMemo(() => seededNoise(Math.max(0, Math.min(80, Math.floor(sparkles))) * 4, 11), [sparkles])
  // From the track's end to the middle of a handle at that end.
  const EDGE = thumbSize / 2
  const at = (fraction: number) => `calc(${EDGE}px + (100% - ${EDGE * 2}px) * ${fraction})`
  const marks = ticks > 1 ? Math.min(50, Math.floor(ticks)) : 0
  const shown = (n: number) => formatValue(n, { decimals, unit, prefix })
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

  // The bubble pops up with a springy overshoot, and two tiny ones rise behind it.
  const up = bubblePlacement === 'top'
  const shownWhen = bubbles === 'always' ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-50 ' + (up ? 'translate-y-3' : '-translate-y-3') + ' group-hover/thumb:opacity-100 group-hover/thumb:scale-100 group-hover/thumb:translate-y-0 group-focus-visible/thumb:opacity-100 group-focus-visible/thumb:scale-100 group-focus-visible/thumb:translate-y-0 group-data-[active]/thumb:opacity-100 group-data-[active]/thumb:scale-100 group-data-[active]/thumb:translate-y-0'
  const bubble = (current: number) =>
    bubbles !== 'never' && (
      <span aria-hidden="true" className={cn('pointer-events-none absolute left-1/2 -translate-x-1/2', up ? 'bottom-full mb-2.5' : 'top-full mt-2.5')}>
        <span
          className={cn(
            'relative block origin-bottom rounded-full bg-gradient-to-b from-white to-zinc-200 px-3 py-1.5 font-mono text-xs font-medium tabular-nums text-zinc-900 shadow-[0_4px_12px_rgba(0,0,0,0.35),inset_0_-2px_3px_rgba(0,0,0,0.12)] ring-1 ring-black/10',
            'transition-[opacity,scale,translate] duration-300 ease-[cubic-bezier(0.34,1.7,0.64,1)] motion-reduce:transition-none',
            !up && 'origin-top',
            shownWhen,
          )}
        >
          {/* A highlight, like light on a soap bubble. */}
          <span className="absolute top-0.5 left-2 h-1 w-3 rounded-full bg-white/80" />
          {shown(current)}
        </span>
        {[
          { size: 7, offset: 4, delay: '60ms' },
          { size: 4, offset: 10, delay: '120ms' },
        ].map((dot) => (
          <span
            key={dot.size}
            style={{ width: dot.size, height: dot.size, transitionDelay: dot.delay, [up ? 'top' : 'bottom']: `calc(100% + ${dot.offset}px)` }}
            className={cn('absolute left-1/2 -translate-x-1/2 rounded-full bg-white/90 shadow-[0_1px_3px_rgba(0,0,0,0.3)] ring-1 ring-black/10 transition-[opacity,scale] duration-300 ease-[cubic-bezier(0.34,1.7,0.64,1)] motion-reduce:transition-none', bubbles === 'always' ? 'opacity-100 scale-100' : 'opacity-0 scale-0 group-hover/thumb:opacity-100 group-hover/thumb:scale-100 group-focus-visible/thumb:opacity-100 group-focus-visible/thumb:scale-100 group-data-[active]/thumb:opacity-100 group-data-[active]/thumb:scale-100')}
          />
        ))}
      </span>
    )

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
      style={{
        left: at(toFraction(current, min, max)),
        width: !chrome && thumbShape === 'pill' ? thumbSize * 0.7 : thumbSize,
        height: !chrome && thumbShape === 'pill' ? thumbSize * 1.3 : thumbSize,
        ...(chrome ? { background: 'conic-gradient(from 20deg, #fafafa, #8e8e93, #ffffff, #6b6b70, #f4f4f5, #9a9a9f, #fcfcfc, #7a7a80, #fafafa)', boxShadow: '0 0 2px 1px rgba(243,243,243,0.55), 0 3px 6px rgba(0,0,0,0.7), inset 0 0 0 1px rgba(255,255,255,0.45), inset 0 -2px 3px rgba(0,0,0,0.35)' } : null),
      }}
      className={cn(
        'group/thumb absolute top-1/2 -translate-x-1/2 -translate-y-1/2 outline-none transition-transform duration-150 motion-reduce:transition-none',
        chrome ? 'rounded-full focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black' : 'bg-[var(--k,#fff)] shadow-[0_1px_4px_rgba(0,0,0,0.4)] ring-2 ring-[var(--a)] focus-visible:ring-4',
        !chrome && thumbShape !== 'square' && 'rounded-full',
        !chrome && thumbShape === 'square' && 'rounded-md',
        active === index ? 'z-20 scale-110' : 'z-10',
      )}
    >
      {chrome && (
        <>
          {/* Fine grooves, like a turned metal cap. */}
          <span aria-hidden="true" className="absolute inset-[10%] rounded-full opacity-60" style={{ background: 'repeating-radial-gradient(circle, rgba(0,0,0,0.22) 0 1px, transparent 1px 3px)' }} />
          <span
            aria-hidden="true"
            className="absolute inset-[34%] rounded-full shadow-[inset_0_1px_2px_rgba(0,0,0,0.7),0_0_0_1px_rgba(0,0,0,0.5)]"
            style={{ background: `radial-gradient(circle at 35% 30%, color-mix(in srgb, ${index === 0 ? from : accentTo} 55%, white), ${index === 0 ? from : accentTo} 55%, #0a0a0a)` }}
          />
        </>
      )}
      {bubble(current)}
    </div>
  )

  const trackHandlers = {
    ref: track,
    onPointerDown: pointerDown,
    onPointerMove: pointerMove,
    onPointerUp: () => setActive(null),
    onPointerCancel: () => setActive(null),
    onLostPointerCapture: () => setActive(null),
  }
  const spanStyle = { left: at(toFraction(low, min, max)), right: at(1 - toFraction(high, min, max)), height: trackHeight }

  return (
    <div
      {...props}
      data-slot="dual-range"
      style={{ ...colorVars({ accent: chrome ? undefined : accent, trackColor, thumbColor }), ...style }}
      className={cn('w-full min-w-48 select-none [--a:#84cc16] dark:[--a:#a3e635]', bubbles !== 'never' && (bubblePlacement === 'top' ? 'pt-8 pb-3' : 'pt-3 pb-8'), bubbles === 'never' && 'py-3', disabled && 'opacity-50', className)}
    >
      {chrome ? (
        <div
          style={{ height: thumbSize + 12, ...(trackColor ? { backgroundColor: trackColor } : null) }}
          className={cn(
            'relative rounded-full bg-[#0c0c0c] shadow-[inset_0_2px_3px_#010101,0_1px_1px_#585858]',
            colorOnHover && 'saturate-0 transition-[filter] duration-300 ease-out focus-within:saturate-100 hover:saturate-100 motion-reduce:transition-none',
          )}
        >
          {/* The ends sit under a knob at either extreme, so each label is centred where that knob would be. */}
          {showEnds && (
            <>
              <span aria-hidden="true" style={{ width: thumbSize + 12 }} className="pointer-events-none absolute inset-y-0 left-0 grid place-items-center font-mono text-xs text-zinc-400">
                {shown(min)}
              </span>
              <span aria-hidden="true" style={{ width: thumbSize + 12 }} className="pointer-events-none absolute inset-y-0 right-0 grid place-items-center font-mono text-xs text-zinc-400">
                {shown(max)}
              </span>
            </>
          )}
          <div
            {...trackHandlers}
            style={{ touchAction: 'pan-y', left: 6, right: 6 }}
            className={cn('absolute inset-y-0', disabled ? 'cursor-not-allowed' : 'cursor-pointer')}
          >
            <div
              aria-hidden="true"
              style={{ ...spanStyle, top: '50%', transform: 'translateY(-50%)', backgroundImage: `linear-gradient(to bottom, rgba(255,255,255,0.38), rgba(255,255,255,0) 52%, rgba(0,0,0,0.3)), linear-gradient(90deg, ${from}, ${accentTo})`, boxShadow: `${glow ? `0 0 ${glow}px color-mix(in srgb, ${accentTo} 45%, transparent), ` : ''}inset 0 1px 0 rgba(255,255,255,0.5), inset 0 -1px 2px rgba(0,0,0,0.5)` }}
              className="absolute overflow-hidden rounded-full"
            >
              {/* Each dot rises through the bar and fades, then starts over. They are spread out in time, so the bar is never empty. */}
              <style>{`@keyframes wefik-dual-rise{0%{transform:translate(0,70%) scale(.3);opacity:0}20%{opacity:1}60%{opacity:.9}100%{transform:translate(var(--drift),-90%) scale(1);opacity:0}}@media (prefers-reduced-motion:reduce){[data-spark]{animation:none!important;opacity:.7!important}}`}</style>
              {Array.from({ length: stars.length / 4 }, (_, index) => {
                const size = 1.5 + stars[index * 4 + 2] * 2.5
                const seconds = 2.4 + stars[index * 4 + 3] * 3.2
                return (
                  <span
                    key={index}
                    data-spark=""
                    style={{
                      left: `${stars[index * 4] * 100}%`,
                      top: `${25 + stars[index * 4 + 1] * 50}%`,
                      width: size,
                      height: size,
                      '--drift': `${(stars[index * 4 + 1] - 0.5) * 14}px`,
                      animation: `wefik-dual-rise ${seconds.toFixed(2)}s ease-in-out -${(stars[index * 4 + 3] * seconds).toFixed(2)}s infinite`,
                    } as React.CSSProperties}
                    className="absolute rounded-full bg-white shadow-[0_0_4px_1px_rgba(255,255,255,0.7)]"
                  />
                )
              })}
            </div>
            {thumb(0, low)}
            {thumb(1, high)}
          </div>
        </div>
      ) : (
        <>
          <div {...trackHandlers} style={{ touchAction: 'pan-y', height: Math.max(24, thumbSize * 1.3) }} className={cn('relative w-full', disabled ? 'cursor-not-allowed' : 'cursor-pointer')}>
            <div aria-hidden="true" style={{ height: trackHeight }} className="absolute inset-x-0 top-1/2 -translate-y-1/2 rounded-full bg-[var(--t,#e4e4e7)] dark:bg-[var(--t,#27272a)]" />
            {Array.from({ length: marks }, (_, index) => (
              <span key={index} aria-hidden="true" style={{ left: at(index / (marks - 1)), top: `calc(50% + ${trackHeight / 2 + 3}px)` }} className="absolute h-1.5 w-px -translate-x-1/2 bg-zinc-400 dark:bg-zinc-600" />
            ))}
            <div
              aria-hidden="true"
              style={{ ...spanStyle, boxShadow: glow ? `0 0 ${glow}px 2px color-mix(in srgb, var(--a) 55%, transparent)` : undefined }}
              className="absolute top-1/2 -translate-y-1/2 rounded-full bg-[var(--a)]"
            />
            {thumb(0, low)}
            {thumb(1, high)}
          </div>
          {showEnds && (
            <div aria-hidden="true" className="mt-1 flex justify-between font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
              <span>{shown(min)}</span>
              <span>{shown(max)}</span>
            </div>
          )}
        </>
      )}
    </div>
  )
}
