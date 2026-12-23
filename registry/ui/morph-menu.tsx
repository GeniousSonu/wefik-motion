'use client'

import { useId, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

export interface MorphMenuItem {
  label: string
  links: { label: string; description?: string; href: string }[]
}

export type MorphMenuProps = Omit<React.ComponentProps<'nav'>, 'children'> & {
  items: MorphMenuItem[]
  /** Width of the panel in pixels. It never grows past the bar's container. */
  panelWidth?: number
  /** Accessible name of the navigation. */
  label?: string
}

/** A header menu with one panel that slides and resizes from heading to heading instead of closing and reopening. */
export function MorphMenu({ items, panelWidth = 300, label = 'Main', className, onKeyDown, ...props }: MorphMenuProps) {
  const [open, setOpen] = useState<number | null>(null)
  const [frame, setFrame] = useState({ x: 0, height: 0, width: panelWidth })
  const root = useRef<HTMLElement>(null)
  const pressedWith = useRef('')
  const triggers = useRef<(HTMLButtonElement | null)[]>([])
  const motionSafe = useMotionSafe()
  const id = useId()
  const transition = motionSafe ? { type: 'spring' as const, stiffness: 380, damping: 34 } : { duration: 0 }

  const show = (index: number) => {
    const trigger = triggers.current[index]
    const room = root.current?.offsetWidth || panelWidth
    const width = Math.min(panelWidth, room)
    const centre = trigger ? trigger.offsetLeft + trigger.offsetWidth / 2 : 0
    setFrame((last) => ({ ...last, width, x: Math.max(0, Math.min(centre - width / 2, room - width)) }))
    setOpen(index)
  }
  // The panel takes the height of whatever is inside it.
  const measure = (node: HTMLUListElement | null) => {
    if (node) setFrame((last) => (last.height === node.offsetHeight ? last : { ...last, height: node.offsetHeight }))
  }

  return (
    <nav
      {...props}
      ref={root}
      aria-label={label}
      className={cn('relative w-full', className)}
      onPointerLeave={(event) => {
        props.onPointerLeave?.(event)
        if (event.pointerType !== 'touch') setOpen(null)
      }}
      onBlur={(event) => {
        props.onBlur?.(event)
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(null)
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.key !== 'Escape' || open === null) return
        triggers.current[open]?.focus()
        setOpen(null)
      }}
    >
      <ul className="flex justify-center gap-1">
        {items.map((item, index) => (
          <li key={item.label}>
            <button
              type="button"
              ref={(node) => {
                triggers.current[index] = node
              }}
              aria-expanded={open === index}
              aria-controls={open === index ? id : undefined}
              onPointerDown={(event) => {
                pressedWith.current = event.pointerType
              }}
              onClick={() => {
                // A mouse has already opened the panel by hovering, so its click must not shut it again.
                if (open === index && pressedWith.current !== 'mouse') setOpen(null)
                else show(index)
                pressedWith.current = ''
              }}
              onPointerEnter={(event) => event.pointerType !== 'touch' && show(index)}
              className={cn('relative rounded-full px-3 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-[#65a30d]', open === index ? 'bg-neutral-500/15' : 'hover:bg-neutral-500/10')}
            >
              {item.label}
            </button>
          </li>
        ))}
      </ul>
      <AnimatePresence>
        {open !== null && items[open] && (
          <motion.div
            id={id}
            className="absolute top-full left-0 z-20 pt-2"
            initial={{ opacity: 0, y: motionSafe ? -8 : 0, x: frame.x, width: frame.width }}
            animate={{ opacity: 1, y: 0, x: frame.x, width: frame.width }}
            exit={{ opacity: 0, y: motionSafe ? -8 : 0 }}
            transition={transition}
          >
            <motion.div
              className="overflow-hidden rounded-2xl border border-neutral-500/20 bg-white text-neutral-900 shadow-xl dark:bg-neutral-900 dark:text-neutral-100"
              initial={false}
              animate={{ height: frame.height || 'auto' }}
              transition={transition}
            >
              <motion.ul key={open} ref={measure} className="grid gap-0.5 p-2" initial={{ opacity: 0, x: motionSafe ? 16 : 0 }} animate={{ opacity: 1, x: 0 }} transition={transition}>
                {items[open].links.map((link) => (
                  <li key={link.label}>
                    <a href={link.href} className="block rounded-xl px-3 py-2 hover:bg-neutral-500/10 focus-visible:outline-2 focus-visible:outline-[#65a30d]">
                      <span className="block text-sm font-medium">{link.label}</span>
                      {link.description && <span className="block text-xs text-neutral-600 dark:text-neutral-400">{link.description}</span>}
                    </a>
                  </li>
                ))}
              </motion.ul>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
