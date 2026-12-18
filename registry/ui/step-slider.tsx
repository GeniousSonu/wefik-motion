'use client'

import { AnimatePresence, motion, useTransform } from 'motion/react'
import { useState } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useRange, type RangeProps } from '@/hooks/wefik/use-range'
import { colorVars, type RangeColors } from '@/lib/wefik/range'
import { cn } from '@/lib/utils'

export type StepSliderProps = Omit<React.ComponentProps<'div'>, 'defaultValue' | 'onChange'> &
  Pick<RangeProps, 'disabled' | 'name' | 'stiffness' | 'damping'> &
  RangeColors & {
    /** One name per step, left to right. */
    steps?: string[]
    /** The step, counting from 0. Pair it with onValueChange. */
    value?: number
    /** Starting step when uncontrolled. Defaults to the middle one. */
    defaultValue?: number
    onValueChange?: (index: number, name: string) => void
    /** Which step names are written out: the two ends, every step, or none. */
    labels?: 'ends' | 'all' | 'none'
    /** Where the names sit: above the track or below it. */
    labelPosition?: 'top' | 'bottom'
    /** Roll the step's name above the handle while you hold it. Not used when every name is already written out. */
    showName?: boolean
    /** The track's height, in pixels. */
    height?: number
    /** The handle's width, in pixels. */
    thumbWidth?: number
    /** How round the track and handle are, in pixels. */
    radius?: number
    /** The widest the slider grows, in pixels. */
    maxWidth?: number
    /** Little marks at every step. */
    ticks?: boolean
    /** Dots along the track. */
    dotted?: boolean
    /** How strong the glass fill is, 0 to 100. */
    fillOpacity?: number
    /** Tints the glass fill. Left out, it is a plain pane of light. */
    fillColor?: string
    /** How long the name takes to roll, in milliseconds. */
    rollSpeed?: number
  }

const dots = { backgroundImage: 'radial-gradient(rgba(127,127,127,0.45) 0.7px, transparent 0.9px)', backgroundSize: '6px 6px' }

/** A stepped slider with a pane of glass for a fill and a bead for a thumb. While you hold it, the step's name rides above the thumb and rolls to the next one. */
export function StepSlider({
  steps = ['Low', 'Medium', 'High'],
  value,
  defaultValue,
  onValueChange,
  labels = 'ends',
  labelPosition = 'top',
  showName = true,
  height = 24,
  thumbWidth = 16,
  radius = 6,
  maxWidth = 320,
  ticks = true,
  dotted = true,
  fillOpacity = 100,
  fillColor,
  rollSpeed = 180,
  accent,
  trackColor,
  thumbColor,
  stiffness,
  damping,
  disabled,
  name,
  className,
  style,
  'aria-label': label = 'Level',
  'aria-labelledby': labelledBy,
  ...props
}: StepSliderProps) {
  const names = steps.length >= 2 ? steps : ['Low', 'High']
  const last = names.length - 1
  const motionSafe = useMotionSafe()
  const range = useRange({ min: 0, max: last, step: 1, value, defaultValue: defaultValue ?? Math.floor(last / 2), disabled, stiffness, damping, onValueChange: (index) => onValueChange?.(index, names[index]) })
  // From the track's end to the middle of the handle, when the handle is at either end.
  const edge = thumbWidth / 2 + 2
  const at = (fraction: number) => `calc(${edge}px + (100% - ${edge * 2}px) * ${fraction})`
  const left = useTransform(range.position, at)
  const fill = useTransform(range.position, (p) => `calc(${edge + thumbWidth / 2}px + (100% - ${edge * 2}px) * ${p})`)
  const thumbLeft = useTransform(range.position, (p) => `calc(${edge - thumbWidth / 2}px + (100% - ${edge * 2}px) * ${p})`)

  // Which way the name rolls: up as the value rises, down as it falls.
  const [seen, setSeen] = useState({ value: range.value, direction: 1 })
  if (seen.value !== range.value) setSeen({ value: range.value, direction: range.value > seen.value ? 1 : -1 })
  const roll = motionSafe ? rollSpeed / 1000 : 0
  const bottom = labelPosition === 'bottom'
  const rolling = showName && labels !== 'all'
  const pct = Math.max(0, Math.min(100, fillOpacity)) / 100
  const glass = fillColor
    ? { backgroundImage: `linear-gradient(to bottom, color-mix(in srgb, ${fillColor} 65%, transparent), color-mix(in srgb, ${fillColor} 25%, transparent))`, opacity: pct }
    : { opacity: pct }

  return (
    <div
      {...props}
      data-slot="step-slider"
      data-dragging={range.dragging || undefined}
      style={{ ...colorVars({ accent, trackColor, thumbColor }), maxWidth, ...style }}
      className={cn('group/step relative w-full select-none [--a:#65a30d] dark:[--a:#a3e635]', bottom ? 'pb-7' : 'pt-7', disabled && 'opacity-50', className)}
    >
      {name && <input type="hidden" name={name} value={range.value} />}
      <div
        className={cn(
          'pointer-events-none absolute inset-x-0 h-6 font-mono text-[11px] text-zinc-600 transition-opacity duration-75 dark:text-zinc-400',
          bottom ? 'bottom-0' : 'top-0',
          labels === 'ends' && rolling && 'group-data-[dragging]/step:opacity-0 group-has-[:focus-visible]/step:opacity-0',
        )}
      >
        {labels === 'ends' && (
          <>
            <span className={cn('absolute left-0.5', bottom ? 'top-1' : 'bottom-0')}>{names[0]}</span>
            <span className={cn('absolute right-0.5', bottom ? 'top-1' : 'bottom-0')}>{names[last]}</span>
          </>
        )}
        {labels === 'all' &&
          names.map((step, index) => (
            <span
              key={index}
              style={{ left: at(index / last) }}
              className={cn('absolute -translate-x-1/2 whitespace-nowrap transition-colors', bottom ? 'top-1' : 'bottom-0', index === range.value && 'font-medium text-[var(--a)]')}
            >
              {step}
            </span>
          ))}
      </div>
      {rolling && (
        <motion.div
          aria-hidden="true"
          style={{ left }}
          className={cn(
            'pointer-events-none absolute flex h-6 -translate-x-1/2 whitespace-nowrap font-mono text-[11px] font-medium text-[var(--a)] opacity-0 transition-opacity duration-75 group-data-[dragging]/step:opacity-100 group-has-[:focus-visible]/step:opacity-100',
            bottom ? 'bottom-0 items-start pt-1' : 'top-0 items-end',
          )}
        >
          <AnimatePresence mode="popLayout" initial={false} custom={seen.direction}>
            <motion.span
              key={range.value}
              custom={seen.direction}
              variants={{
                enter: (direction: number) => ({ y: 9 * direction, opacity: 0, filter: 'blur(2px)' }),
                rest: { y: 0, opacity: 1, filter: 'blur(0px)' },
                exit: (direction: number) => ({ y: -9 * direction, opacity: 0, filter: 'blur(2px)' }),
              }}
              initial="enter"
              animate="rest"
              exit="exit"
              transition={{ duration: roll, ease: [0.33, 1, 0.68, 1] }}
            >
              {names[range.value]}
            </motion.span>
          </AnimatePresence>
        </motion.div>
      )}

      <div
        {...range.trackProps}
        className={cn('relative w-full bg-[var(--t,#e4e4e7)] ring-1 ring-inset ring-black/10 dark:bg-[var(--t,#18181b)] dark:ring-white/10', disabled ? 'cursor-not-allowed' : 'cursor-grab active:cursor-grabbing')}
        style={{ ...range.trackProps.style, height, borderRadius: radius, ...(dotted ? dots : null) }}
      >
        {ticks &&
          names.map((_, index) => (
            <span key={index} aria-hidden="true" style={{ left: at(index / last) }} className="absolute top-1/2 h-1 w-px -translate-x-1/2 -translate-y-1/2 bg-zinc-400/70 dark:bg-white/25" />
          ))}
        {/* The glass fill: a tint strongest at the top, a band of light and a rim along the top edge. */}
        <motion.div
          aria-hidden="true"
          style={{ width: fill, borderRadius: radius, ...glass }}
          className={cn(
            'pointer-events-none absolute inset-y-0 left-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] ring-1 ring-inset ring-black/10 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] dark:ring-white/15',
            !fillColor && 'bg-gradient-to-b from-zinc-900/30 to-zinc-900/10 dark:from-white/30 dark:to-white/10',
          )}
        />
        <motion.div
          {...range.thumbProps}
          aria-label={labelledBy ? undefined : label}
          aria-labelledby={labelledBy}
          aria-valuetext={names[range.value]}
          style={{ left: thumbLeft, width: thumbWidth, borderRadius: Math.max(0, radius - 1) }}
          className="absolute inset-y-0.5 bg-[var(--k,#f4f4f5)] shadow-[0_1px_2px_rgba(0,0,0,0.35)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--a)] dark:bg-[var(--k,#09090b)]"
        >
          <span aria-hidden="true" style={{ borderRadius: Math.max(0, radius - 1) }} className="absolute inset-0 bg-gradient-to-b from-zinc-900/35 to-zinc-900/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] ring-1 ring-inset ring-black/15 dark:from-white/45 dark:to-white/10 dark:ring-white/25" />
          <span aria-hidden="true" className="absolute top-1/2 left-1/2 h-1/2 w-0.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--a)]" />
        </motion.div>
      </div>
    </div>
  )
}
