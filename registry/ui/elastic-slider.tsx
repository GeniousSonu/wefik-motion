'use client'

import { motion, useSpring, useTransform } from 'motion/react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useRange, type RangeProps } from '@/hooks/wefik/use-range'
import { clamp } from '@/lib/wefik/range'
import { cn } from '@/lib/utils'

const HEIGHT = 48 // the track's room, in pixels; the path is drawn on a 100 by 48 canvas
const MID = HEIGHT / 2
const REACH = 22 // the most the line can bend, in pixels
const bump = (x: number, centre: number) => Math.exp(-(((x - centre) / 16) ** 2))

/** The line from the left end up to `until`, bent toward `bend` around `centre`. Both are in canvas units. */
function curve(bend: number, centre: number, until: number): string {
  const points: string[] = []
  for (let x = 0; x < until; x += 2) points.push(`${x.toFixed(1)} ${(MID + bend * bump(x, centre)).toFixed(2)}`)
  points.push(`${until.toFixed(1)} ${(MID + bend * bump(until, centre)).toFixed(2)}`)
  return 'M' + points.join('L')
}

export type ElasticSliderProps = Omit<React.ComponentProps<'div'>, 'defaultValue' | 'onChange'> & RangeProps

/** A slider whose line is a rubber band. Drag up or down as you slide and the line stretches toward the pointer; let go and it snaps back with a wobble. */
export function ElasticSlider({ min, max, step, value, defaultValue, onValueChange, disabled, name, className, 'aria-label': label = 'Value', 'aria-labelledby': labelledBy, ...props }: ElasticSliderProps) {
  const motionSafe = useMotionSafe()
  const range = useRange({ min, max, step, value, defaultValue, onValueChange, disabled })
  const bend = useSpring(0, { stiffness: 320, damping: 9 })
  const base = useTransform([bend, range.position], ([b, p]: number[]) => curve(b, p * 100, 100))
  const filled = useTransform([bend, range.position], ([b, p]: number[]) => curve(b, p * 100, p * 100))
  const left = useTransform(range.position, (p) => `${p * 100}%`)
  const top = useTransform(bend, (b) => MID + b)

  const pull = (event: React.PointerEvent<HTMLElement>) => {
    if (!motionSafe) return
    const box = event.currentTarget.getBoundingClientRect()
    bend.set(clamp((event.clientY - (box.top + box.height / 2)) * 0.7, -REACH, REACH))
  }

  return (
    <div {...props} data-slot="elastic-slider" className={cn('w-full min-w-48 select-none px-3', disabled && 'opacity-50', className)}>
      {name && <input type="hidden" name={name} value={range.value} />}
      <div
        {...range.trackProps}
        onPointerDown={(event) => (range.trackProps.onPointerDown(event), pull(event))}
        onPointerMove={(event) => (range.trackProps.onPointerMove(event), range.dragging && pull(event))}
        onPointerUp={() => (range.trackProps.onPointerUp(), bend.set(0))}
        onPointerCancel={() => (range.trackProps.onPointerCancel(), bend.set(0))}
        onLostPointerCapture={() => (range.trackProps.onLostPointerCapture(), bend.set(0))}
        style={{ ...range.trackProps.style, touchAction: 'none' }}
        className={cn('relative h-12 w-full', disabled ? 'cursor-not-allowed' : 'cursor-pointer')}
      >
        <svg aria-hidden="true" viewBox={`0 0 100 ${HEIGHT}`} preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
          <motion.path d={base} fill="none" strokeWidth="4" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="stroke-zinc-300 dark:stroke-zinc-700" />
          <motion.path d={filled} fill="none" strokeWidth="4" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="stroke-[#65a30d] dark:stroke-[#a3e635]" />
        </svg>
        <motion.div
          {...range.thumbProps}
          aria-label={labelledBy ? undefined : label}
          aria-labelledby={labelledBy}
          style={{ left, top, x: '-50%', y: '-50%' }}
          className="absolute size-5 rounded-full bg-white shadow-[0_1px_4px_rgba(0,0,0,0.4)] outline-none ring-2 ring-[#65a30d] focus-visible:ring-4 data-[dragging]:scale-110 dark:ring-[#a3e635]"
        />
      </div>
    </div>
  )
}
