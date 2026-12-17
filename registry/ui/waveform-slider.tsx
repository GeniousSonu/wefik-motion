'use client'

import { useMemo, useRef } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useRange, type RangeProps } from '@/hooks/wefik/use-range'
import { seededNoise } from '@/lib/wefik/range'
import { cn } from '@/lib/utils'

/** The height of each bar, 0.2 to 1: the same every time for a given count and seed. */
export function barHeights(bars: number, seed = 7): number[] {
  return seededNoise(bars, seed).map((noise, index) => 0.2 + 0.8 * (0.55 * noise + 0.45 * Math.abs(Math.sin(index * 0.37 + seed))))
}

export type WaveformSliderProps = Omit<React.ComponentProps<'div'>, 'defaultValue' | 'onChange'> &
  RangeProps & {
    /** How many bars the wave has. */
    bars?: number
    /** Changes the shape of the wave. */
    seed?: number
  }

/** A waveform you scrub, like an audio player. Played bars take the accent colour and the bars near your pointer lift. */
export function WaveformSlider({ min, max, step, value, defaultValue, onValueChange, disabled, name, bars = 56, seed = 7, className, ...props }: WaveformSliderProps) {
  const motionSafe = useMotionSafe()
  const range = useRange({ min, max, step, value, defaultValue, onValueChange, disabled })
  const count = Math.max(8, Math.floor(bars))
  const heights = useMemo(() => barHeights(count, seed), [count, seed])
  const row = useRef<HTMLDivElement>(null)

  // Written straight onto the bars: lifting the ones near the pointer should cost no render.
  const lift = (clientX: number | null) => {
    const box = row.current?.getBoundingClientRect()
    row.current?.childNodes.forEach((bar, index) => {
      const away = clientX === null || !box || !box.width ? Infinity : ((index + 0.5) / count - (clientX - box.left) / box.width) / 0.07
      const near = Math.exp(-(away * away))
      ;(bar as HTMLElement).style.transform = near > 0.01 ? `scaleY(${(1 + 0.4 * near).toFixed(3)})` : ''
    })
  }

  return (
    <div
      {...props}
      {...range.trackProps}
      {...range.thumbProps}
      data-slot="waveform-slider"
      onPointerMove={(event) => {
        range.trackProps.onPointerMove(event)
        if (motionSafe && !disabled) lift(event.clientX)
      }}
      onPointerLeave={() => lift(null)}
      className={cn('flex h-16 w-full min-w-48 select-none items-center rounded-lg px-1 outline-none focus-visible:ring-2 focus-visible:ring-[#65a30d]', disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer', className)}
    >
      {name && <input type="hidden" name={name} value={range.value} />}
      <div ref={row} aria-hidden="true" className="flex h-full w-full items-center gap-[3px]">
        {heights.map((height, index) => (
          <span
            key={index}
            style={{ height: `${height * 100}%` }}
            className={cn('flex-1 rounded-full transition-[background-color,transform] duration-100 motion-reduce:transition-none', (index + 0.5) / count <= range.fraction ? 'bg-[#65a30d] dark:bg-[#a3e635]' : 'bg-zinc-300 dark:bg-zinc-700')}
          />
        ))}
      </div>
    </div>
  )
}
