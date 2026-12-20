'use client'

import { motion, type HTMLMotionProps } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { GlassSurface, glassThemes, type GlassSurfaceProps } from '@/components/ui/glass-surface'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

export type GlassSearchProps = Omit<HTMLMotionProps<'form'>, 'onSubmit' | 'children' | 'animate' | 'initial' | 'transition'> & {
  /** Controlled open state. Pair it with onOpenChange. */
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Called with the text when the person presses Enter or the search icon. */
  onSearch?: (value: string) => void
  /** Accessible name of the search, also used by the closed button. */
  label?: string
  placeholder?: string
  /** Width when open, in pixels. */
  width?: number
  /** Height of the bar, and width when closed, in pixels. */
  size?: number
  /** The glass colours: follow the page's theme, or stay light or dark. */
  theme?: GlassSurfaceProps['theme']
}

const magnifier = 'M13 5C17.4 5 21 8.6 21 13C21 17.4 17.4 21 13 21C8.6 21 5 17.4 5 13C5 8.6 8.6 5 13 5ZM19 19L27 27'

function Magnifier({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" fill="none" className={className}>
      <path d={magnifier} stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** A glass bubble that stretches into a search bar. The glass is a lens where it is small, and frosted once it is wide. */
export function GlassSearch({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  value: valueProp,
  defaultValue = '',
  onValueChange,
  onSearch,
  label = 'Search',
  placeholder = 'Search',
  width = 282,
  size = 76,
  theme = 'auto',
  className,
  style,
  onBlur,
  onKeyDown,
  ...props
}: GlassSearchProps) {
  const motionSafe = useMotionSafe()
  const [ownOpen, setOwnOpen] = useState(defaultOpen)
  const [ownValue, setOwnValue] = useState(defaultValue)
  const open = openProp ?? ownOpen
  const value = valueProp ?? ownValue
  const field = useRef<HTMLInputElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const wasOpen = useRef(open)
  const giveFocusBack = useRef(false)

  const setOpen = (next: boolean) => {
    setOwnOpen(next)
    onOpenChange?.(next)
  }

  // Opening puts the cursor in the field; closing from the keyboard returns focus to the button.
  useEffect(() => {
    if (open && !wasOpen.current) field.current?.focus()
    if (!open && wasOpen.current && giveFocusBack.current) button.current?.focus()
    if (!open) giveFocusBack.current = false
    wasOpen.current = open
  }, [open])

  const target = open ? { width, height: size } : { width: size, height: size }
  // A little overshoot, so the bubble stretches and settles like liquid.
  const morph = open
    ? { width: [null, size, width + 14, width], height: [null, size + 8, size - 5, size] }
    : { width: [null, width + 16, size - 9, size], height: [null, size - 7, size + 7, size] }

  return (
    <motion.form
      {...props}
      role="search"
      aria-label={label}
      data-glass-host=""
      data-motion={motionSafe ? 'on' : 'off'}
      data-open={open}
      initial={false}
      animate={motionSafe ? morph : target}
      transition={motionSafe ? { duration: 0.68, times: open ? [0, 0.25, 0.78, 1] : [0, 0.22, 0.82, 1], ease: [0.27, 0.71, 0.26, 1] } : { duration: 0 }}
      onSubmit={(event) => {
        event.preventDefault()
        onSearch?.(value)
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.key === 'Escape' && open) {
          event.preventDefault()
          giveFocusBack.current = true
          setOpen(false)
        }
      }}
      onBlur={(event) => {
        onBlur?.(event)
        if (open && !value && !event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false)
      }}
      style={{ maxWidth: 'calc(100vw - 24px)', ...style }}
      className={cn('relative block rounded-full text-(color:--glass-fg)', glassThemes[theme], className)}
    >
      <GlassSurface refract={!open} theme={theme} radius={9999} aria-hidden="true" className="pointer-events-none absolute inset-0" />
      {open ? (
        <motion.div
          initial={motionSafe ? { opacity: 0, filter: 'blur(9px)' } : false}
          animate={{ opacity: 1, filter: 'blur(0px)' }}
          transition={{ duration: motionSafe ? 0.35 : 0, delay: motionSafe ? 0.25 : 0 }}
          className="absolute inset-0 flex items-center gap-3 px-4"
        >
          <button type="submit" aria-label="Submit" className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white/20 ring-1 ring-white/30 ring-inset outline-none focus-visible:outline-none! focus-visible:ring-2 focus-visible:ring-white/80">
            <Magnifier className="size-6" />
          </button>
          <input
            ref={field}
            type="search"
            aria-label={label}
            placeholder={placeholder}
            value={value}
            onChange={(event) => {
              setOwnValue(event.target.value)
              onValueChange?.(event.target.value)
            }}
            className="min-w-0 flex-1 bg-transparent text-lg font-medium outline-none focus-visible:outline-none! placeholder:text-current placeholder:opacity-60"
          />
        </motion.div>
      ) : (
        <motion.button
          ref={button}
          type="button"
          aria-label={label}
          aria-expanded="false"
          onClick={() => setOpen(true)}
          initial={motionSafe ? { opacity: 0, scale: 1.14 } : false}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: motionSafe ? 0.31 : 0, delay: motionSafe ? 0.23 : 0 }}
          className="absolute inset-0 grid cursor-pointer place-items-center rounded-full outline-none focus-visible:outline-none! focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-inset"
        >
          <Magnifier className="size-8" />
        </motion.button>
      )}
    </motion.form>
  )
}
