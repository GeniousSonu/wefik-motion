'use client'

import { useRef, type ReactNode } from 'react'
import { useFinePointer } from '@/hooks/wefik/use-fine-pointer'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

/** Size of an item whose centre is `offset` pixels from the pointer. */
export function dockScale(offset: number, distance: number, magnification: number): number {
  const near = 1 - Math.min(Math.abs(offset), distance) / distance
  return 1 + (magnification - 1) * near
}

export interface DockItem {
  label: string
  icon: ReactNode
  href?: string
  onSelect?: () => void
}

export type GlassDockProps = Omit<React.ComponentProps<'nav'>, 'children'> & {
  items: DockItem[]
  /** Largest item size, as a multiple. */
  magnification?: number
  /** How far from the pointer, in pixels, items still grow. */
  distance?: number
  /** Accessible name of the dock. */
  label?: string
  /** Width and height of each icon in pixels. */
  size?: number
}

export function GlassDock({ items, magnification = 1.5, distance = 120, label = 'Dock', size = 40, className, ...props }: GlassDockProps) {
  const finePointer = useFinePointer()
  const motionSafe = useMotionSafe()
  const magnifies = finePointer && motionSafe
  const controls = useRef<(HTMLElement | null)[]>([])

  const resize = (element: HTMLElement | null, size: number) => {
    if (element) element.style.transform = size === 1 ? '' : `scale(${size})`
  }
  const reset = () => controls.current.forEach((element) => resize(element, 1))

  return (
    <nav {...props} aria-label={label} className={cn('inline-block max-w-full', className)}>
      <ul
        className="flex items-end gap-1 rounded-2xl border border-white/20 bg-neutral-500/20 p-2 backdrop-blur-md sm:gap-2"
        onPointerMove={(event) => {
          if (!magnifies || event.pointerType === 'touch') return
          for (const element of controls.current) {
            if (!element) continue
            // The list item does not scale, so measuring it stays stable.
            const box = element.parentElement!.getBoundingClientRect()
            resize(element, dockScale(event.clientX - (box.left + box.width / 2), distance, magnification))
          }
        }}
        onPointerLeave={reset}
      >
        {items.map((item, index) => {
          const Control = item.href ? 'a' : 'button'
          return (
            <li key={item.label} className="relative">
              <Control
                ref={(element: HTMLElement | null) => {
                  controls.current[index] = element
                }}
                {...(item.href ? { href: item.href } : { type: 'button' as const })}
                aria-label={item.label}
                onClick={item.onSelect}
                onFocus={(event: React.FocusEvent<HTMLElement>) => magnifies && resize(event.currentTarget, magnification)}
                onBlur={(event: React.FocusEvent<HTMLElement>) => resize(event.currentTarget, 1)}
                style={{ width: size, height: size }}
                className="group grid origin-bottom place-items-center rounded-xl bg-neutral-900/80 text-lg text-white transition-transform duration-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#65a30d]"
              >
                <span aria-hidden="true">{item.icon}</span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-7 whitespace-nowrap rounded-md bg-neutral-900 px-2 py-0.5 text-xs opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                >
                  {item.label}
                </span>
              </Control>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
