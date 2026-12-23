'use client'

import { useId, useRef, useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

/** Where item `index` of `count` sits, in pixels from the button, on an arc of `arc` degrees opening upwards. */
export function orbitPosition(index: number, count: number, radius: number, arc: number) {
  const step = count > 1 ? arc / (arc >= 360 ? count : count - 1) : 0
  const angle = ((-90 - (arc >= 360 ? 0 : arc / 2) + (count > 1 ? step * index : arc / 2)) * Math.PI) / 180
  return { x: Math.round(Math.cos(angle) * radius), y: Math.round(Math.sin(angle) * radius) }
}

export interface OrbitMenuItem {
  label: string
  icon: ReactNode
  href?: string
  onSelect?: () => void
}

export type OrbitMenuProps = Omit<React.ComponentProps<'nav'>, 'children'> & {
  items: OrbitMenuItem[]
  /** Distance from the button to each item, in pixels. */
  radius?: number
  /** How much of a circle the items spread over, in degrees. */
  arc?: number
  /** Accessible name of the navigation. */
  label?: string
}

/** A round button whose destinations spring out around it on an arc. */
export function OrbitMenu({ items, radius = 104, arc = 180, label = 'Quick menu', className, onKeyDown, ...props }: OrbitMenuProps) {
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const motionSafe = useMotionSafe()
  const id = useId()
  const close = () => {
    setOpen(false)
    button.current?.focus({ preventScroll: true })
  }

  return (
    <nav
      {...props}
      aria-label={label}
      className={cn('relative inline-grid size-14 place-items-center', className)}
      onBlur={(event) => {
        props.onBlur?.(event)
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.key === 'Escape' && open) close()
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen((value) => !value)}
        className="relative z-10 grid size-14 place-items-center rounded-full bg-neutral-900 text-white shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#65a30d] dark:bg-white dark:text-neutral-900"
      >
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-6"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          initial={false}
          animate={{ rotate: open ? 135 : 0 }}
          transition={motionSafe ? { type: 'spring', stiffness: 300, damping: 20 } : { duration: 0 }}
        >
          <path d="M12 5v14M5 12h14" />
        </motion.svg>
      </button>
      {/* Closed items are hidden from the keyboard and from screen readers. */}
      <ul id={id} inert={!open} className="absolute inset-0">
        {items.map((item, index) => {
          const Control = item.href ? 'a' : 'button'
          const at = orbitPosition(index, items.length, radius, arc)
          return (
            <motion.li
              key={item.label}
              className="absolute top-1 left-1"
              initial={false}
              animate={open ? { x: at.x, y: at.y, scale: 1, opacity: 1 } : { x: 0, y: 0, scale: 0.4, opacity: 0 }}
              transition={motionSafe ? { type: 'spring', stiffness: 420, damping: 24, delay: (open ? index : items.length - 1 - index) * 0.035 } : { duration: 0 }}
            >
              <Control
                {...(item.href ? { href: item.href } : { type: 'button' as const })}
                aria-label={item.label}
                onClick={() => {
                  item.onSelect?.()
                  close()
                }}
                className="group relative grid size-12 place-items-center rounded-full border border-neutral-500/20 bg-white text-neutral-900 shadow-md hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#65a30d] motion-safe:transition-transform dark:bg-neutral-800 dark:text-white [&>span>svg]:size-5"
              >
                <span aria-hidden="true">{item.icon}</span>
                <span aria-hidden="true" className="pointer-events-none absolute -top-7 rounded-md bg-neutral-900 px-2 py-0.5 text-xs whitespace-nowrap text-white opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100">
                  {item.label}
                </span>
              </Control>
            </motion.li>
          )
        })}
      </ul>
    </nav>
  )
}
