'use client'

import { AnimatePresence, motion, useTransform } from 'motion/react'
import { useState } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useRange, type RangeProps } from '@/hooks/wefik/use-range'
import { cn } from '@/lib/utils'

// From the track's end to the middle of the thumb, when the thumb is at either end.
const EDGE = 10
const at = (fraction: number) => `calc(${EDGE}px + (100% - ${EDGE * 2}px) * ${fraction})`

const dots = { backgroundImage: 'radial-gradient(rgba(127,127,127,0.45) 0.7px, transparent 0.9px)', backgroundSize: '6px 6px' }

export type StepSliderProps = Omit<React.ComponentProps<'div'>, 'defaultValue' | 'onChange'> &
  Pick<RangeProps, 'disabled' | 'name'> & {
    /** One name per step, left to right. */
    steps?: string[]
    /** The step, counting from 0. Pair it with onValueChange. */
    value?: number
    /** Starting step when uncontrolled. Defaults to the middle one. */
    defaultValue?: number
    onValueChange?: (index: number, name: string) => void
    /** Caption the two ends while the slider is at rest. */
    showEnds?: boolean
  }

/** A stepped slider with a pane of glass for a fill and a bead for a thumb. While you hold it, the step's name rides above the thumb and rolls to the next one. */
export function StepSlider({ steps = ['Low', 'Medium', 'High'], value, defaultValue, onValueChange, showEnds = true, disabled, name, className, 'aria-label': label = 'Level', 'aria-labelledby': labelledBy, ...props }: StepSliderProps) {
  const names = steps.length >= 2 ? steps : ['Low', 'High']
  const last = names.length - 1
  const motionSafe = useMotionSafe()
  const range = useRange({ min: 0, max: last, step: 1, value, defaultValue: defaultValue ?? Math.floor(last / 2), disabled, onValueChange: (index) => onValueChange?.(index, names[index]) })
  const left = useTransform(range.position, at)
  const fill = useTransform(range.position, (p) => `calc(${EDGE * 2}px + (100% - ${EDGE * 2}px) * ${p})`)
  const thumbLeft = useTransform(range.position, (p) => `calc(${EDGE - 8}px + (100% - ${EDGE * 2}px) * ${p})`)

  // Which way the name rolls: up as the value rises, down as it falls.
  const [seen, setSeen] = useState({ value: range.value, direction: 1 })
  if (seen.value !== range.value) setSeen({ value: range.value, direction: range.value > seen.value ? 1 : -1 })
  const roll = motionSafe ? 0.18 : 0

  return (
    <div
      {...props}
      data-slot="step-slider"
      data-dragging={range.dragging || undefined}
      className={cn('group/step relative w-full max-w-xs select-none pt-7', disabled && 'opacity-50', className)}
    >
      {name && <input type="hidden" name={name} value={range.value} />}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-6 font-mono text-[11px] text-zinc-600 transition-opacity duration-75 group-data-[dragging]/step:opacity-0 group-has-[:focus-visible]/step:opacity-0 dark:text-zinc-400">
        {showEnds && (
          <>
            <span className="absolute left-0.5 bottom-0">{names[0]}</span>
            <span className="absolute right-0.5 bottom-0">{names[last]}</span>
          </>
        )}
      </div>
      <motion.div
        aria-hidden="true"
        style={{ left }}
        className="pointer-events-none absolute top-0 flex h-6 -translate-x-1/2 items-end whitespace-nowrap font-mono text-[11px] font-medium text-zinc-900 opacity-0 transition-opacity duration-75 group-data-[dragging]/step:opacity-100 group-has-[:focus-visible]/step:opacity-100 dark:text-zinc-100"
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

      <div
        {...range.trackProps}
        className={cn('relative h-6 w-full rounded-md bg-zinc-200 ring-1 ring-inset ring-black/10 dark:bg-zinc-900 dark:ring-white/10', disabled ? 'cursor-not-allowed' : 'cursor-grab active:cursor-grabbing')}
        style={{ ...range.trackProps.style, ...dots }}
      >
        {names.map((_, index) => (
          <span key={index} aria-hidden="true" style={{ left: at(index / last) }} className="absolute top-1/2 h-1 w-px -translate-x-1/2 -translate-y-1/2 bg-zinc-400/70 dark:bg-white/25" />
        ))}
        {/* The glass fill: a tint strongest at the top, a band of light and a rim along the top edge. */}
        <motion.div
          aria-hidden="true"
          style={{ width: fill }}
          className="pointer-events-none absolute inset-y-0 left-0 rounded-md bg-gradient-to-b from-zinc-900/30 to-zinc-900/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] ring-1 ring-inset ring-black/10 dark:from-white/30 dark:to-white/10 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] dark:ring-white/15"
        />
        <motion.div
          {...range.thumbProps}
          aria-label={labelledBy ? undefined : label}
          aria-labelledby={labelledBy}
          aria-valuetext={names[range.value]}
          style={{ left: thumbLeft }}
          className="absolute inset-y-0.5 w-4 rounded-[5px] bg-zinc-100 shadow-[0_1px_2px_rgba(0,0,0,0.35)] outline-none focus-visible:ring-2 focus-visible:ring-[#65a30d] dark:bg-zinc-950"
        >
          <span aria-hidden="true" className="absolute inset-0 rounded-[5px] bg-gradient-to-b from-zinc-900/35 to-zinc-900/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] ring-1 ring-inset ring-black/15 dark:from-white/45 dark:to-white/10 dark:ring-white/25" />
        </motion.div>
      </div>
    </div>
  )
}
