'use client'

import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { GlassSurface, type GlassSurfaceProps } from '@/components/ui/glass-surface'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

export interface SegmentedOption {
  value: string
  label: ReactNode
}

export type GlassSegmentedProps = Omit<React.ComponentProps<'div'>, 'onChange' | 'defaultValue'> & {
  options: SegmentedOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Accessible name of the group. */
  label: string
  /** Form field name shared by the radios. */
  name?: string
  /** The glass colours: follow the page's theme, or stay light or dark. */
  theme?: GlassSurfaceProps['theme']
}

/** A row of choices with one glass pill that slides to the selected one. Native radios underneath, so arrow keys and forms just work. */
export function GlassSegmented({ options, value, defaultValue, onValueChange, label, name, theme = 'auto', className, ...props }: GlassSegmentedProps) {
  const motionSafe = useMotionSafe()
  const group = useRef<HTMLDivElement>(null)
  const generated = useId()
  const [own, setOwn] = useState(defaultValue ?? options[0]?.value)
  const [box, setBox] = useState({ left: 0, width: 0 })
  const current = value ?? own

  // The pill is measured when the choice changes or the group resizes, never on a frame loop.
  useLayoutEffect(() => {
    const node = group.current
    if (!node) return
    const measure = () => {
      const option = node.querySelector<HTMLInputElement>('input:checked')?.closest('label')
      const left = option?.offsetLeft ?? 0
      const width = option?.offsetWidth ?? 0
      setBox((previous) => (previous.left === left && previous.width === width ? previous : { left, width }))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [current, options])

  return (
    <div data-slot="glass-segmented" data-motion={motionSafe ? 'on' : 'off'} className={cn('inline-block max-w-full', className)} {...props}>
      <GlassSurface theme={theme} radius={999} className="inline-flex p-1 text-sm font-medium">
        <div ref={group} role="radiogroup" aria-label={label} className="relative inline-flex">
          <GlassSurface
            data-slot="pill"
            refract
            theme={theme}
            radius={999}
            aria-hidden="true"
            className={cn('pointer-events-none absolute inset-y-0 left-0', motionSafe && 'transition-[transform,width] duration-300 ease-out')}
            style={{ width: box.width, transform: `translateX(${box.left}px)`, visibility: box.width > 0 ? 'visible' : 'hidden' }}
          />
          {options.map((option) => (
            <label
              key={option.value}
              className="relative z-10 cursor-pointer rounded-full px-4 py-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#65a30d]"
            >
              <input
                type="radio"
                name={name ?? `glass-segmented-${generated}`}
                value={option.value}
                checked={current === option.value}
                onChange={() => (setOwn(option.value), onValueChange?.(option.value))}
                className="sr-only"
              />
              {option.label}
            </label>
          ))}
        </div>
      </GlassSurface>
    </div>
  )
}
