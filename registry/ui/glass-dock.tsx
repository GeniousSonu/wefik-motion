'use client'

import { useRef, type ReactNode } from 'react'
import { useFinePointer } from '@/hooks/wefik/use-fine-pointer'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'
import { GlassSurface } from '@/components/ui/glass-surface'

/** Size of an item whose centre is `offset` pixels from the pointer: a soft hill, flat at both ends. */
export function dockScale(offset: number, distance: number, magnification: number): number {
  const near = (1 + Math.cos((Math.PI * Math.min(Math.abs(offset), distance)) / distance)) / 2
  return 1 + (magnification - 1) * near
}

export interface DockItem {
  label: string
  icon: ReactNode
  href?: string
  onSelect?: () => void
  /** Background of the tile: any CSS colour or gradient. Without one the tile is plain glass. */
  color?: string
  /** Shows a dot under the item, for what is open now. */
  active?: boolean
  /** A count in the corner. Zero or nothing hides it. */
  badge?: number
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
  /** The glass colours: follow the page's theme, or stay light or dark. */
  theme?: 'auto' | 'light' | 'dark'
}

const ease = 'duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none'

export function GlassDock({ items, magnification = 1.6, distance = 140, label = 'Dock', size = 48, theme = 'auto', className, ...props }: GlassDockProps) {
  const finePointer = useFinePointer()
  const motionSafe = useMotionSafe()
  const magnifies = finePointer && motionSafe
  const slots = useRef<(HTMLLIElement | null)[]>([])
  const plate = useRef<HTMLDivElement>(null)

  // Grows the items near `at`, measured from the left of the list, and pushes the others aside to make room.
  // Layout never changes, so positions can be read at any moment. Null puts everything back.
  const swell = (at: number | null) => {
    const found = slots.current.slice(0, items.length).map((slot) => {
      const width = slot?.offsetWidth || size
      const scale = at === null || !slot ? 1 : dockScale(at - (slot.offsetLeft + slot.offsetWidth / 2), distance, magnification)
      return { slot, scale, extra: width * (scale - 1) }
    })
    const total = found.reduce((sum, item) => sum + item.extra, 0)
    let before = -total / 2
    for (const { slot, scale, extra } of found) {
      if (!slot) continue
      const shift = before + extra / 2
      before += extra
      slot.style.transform = shift ? `translateX(${shift}px)` : ''
      slot.style.setProperty('--grow', String(scale))
      const control = slot.firstElementChild as HTMLElement
      control.style.transform = scale === 1 ? '' : `scale(${scale})`
    }
    if (plate.current) plate.current.style.insetInline = `${-total / 2}px`
  }
  const centre = (index: number) => {
    const slot = slots.current[index]
    return slot ? slot.offsetLeft + slot.offsetWidth / 2 : 0
  }
  const hop = (slot: HTMLElement | null) => {
    if (!motionSafe) return
    slot?.querySelector('[data-face]')?.animate?.([{ translate: '0 0' }, { translate: '0 -35%' }, { translate: '0 0' }, { translate: '0 -12%' }, { translate: '0 0' }], { duration: 620, easing: 'ease-out' })
  }

  return (
    <nav {...props} aria-label={label} className={cn('inline-block max-w-full', className)}>
      <ul
        className="relative isolate flex items-end gap-[clamp(0.25rem,1.5vw,0.625rem)] px-2.5 pt-2.5 pb-3"
        onPointerMove={(event) => {
          if (!magnifies || event.pointerType === 'touch') return
          swell(event.clientX - event.currentTarget.getBoundingClientRect().left)
        }}
        onPointerLeave={() => swell(null)}
      >
        <li aria-hidden="true" role="presentation" className="contents">
          <div ref={plate} className={cn('pointer-events-none absolute inset-0 -z-10 transition-[inset]', ease)}>
            <GlassSurface radius={24} theme={theme} className="size-full" />
          </div>
        </li>
        {items.map((item, index) => {
          const Control = item.href ? 'a' : 'button'
          return (
            <li
              key={item.label}
              ref={(element) => {
                slots.current[index] = element
              }}
              // On a narrow screen the icons shrink together so the dock still fits.
              style={{ width: size, maxWidth: `calc((100vw - 6rem) / ${items.length})`, '--grow': 1 } as React.CSSProperties}
              className={cn('relative aspect-square transition-transform hover:z-10', ease)}
            >
              <Control
                {...(item.href ? { href: item.href } : { type: 'button' as const })}
                aria-label={item.badge ? `${item.label}, ${item.badge}` : item.label}
                aria-current={item.active ? 'page' : undefined}
                onClick={() => {
                  hop(slots.current[index])
                  item.onSelect?.()
                }}
                onFocus={() => magnifies && swell(centre(index))}
                onBlur={() => swell(null)}
                className={cn(
                  'peer grid size-full origin-bottom place-items-center rounded-[28%] text-white transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#65a30d]',
                  ease,
                )}
              >
                <span
                  data-face=""
                  aria-hidden="true"
                  style={{ background: item.color }}
                  className={cn(
                    'relative grid size-full place-items-center rounded-[inherit] text-[1.35rem] shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-6px_12px_rgba(0,0,0,0.12),0_4px_10px_rgba(0,0,0,0.25)] [&>svg]:size-[56%] [&>svg]:drop-shadow-[0_1px_1px_rgba(0,0,0,0.25)]',
                    !item.color && 'bg-neutral-900/70',
                  )}
                >
                  {item.icon}
                </span>
                {!!item.badge && (
                  <span aria-hidden="true" className="absolute -top-1 -right-1 grid h-4 min-w-4 place-items-center rounded-full bg-red-600 px-1 text-[0.625rem] font-semibold text-white">
                    {item.badge}
                  </span>
                )}
              </Control>
              <span
                aria-hidden="true"
                style={{ bottom: 'calc(var(--grow) * 100% + 0.75rem)' }}
                className="pointer-events-none absolute left-1/2 -translate-x-1/2 translate-y-1 rounded-lg bg-neutral-900/90 px-2.5 py-1 text-xs font-medium whitespace-nowrap text-white opacity-0 shadow-lg backdrop-blur transition-[opacity,translate] duration-150 peer-hover:translate-y-0 peer-hover:opacity-100 peer-focus-visible:translate-y-0 peer-focus-visible:opacity-100 motion-reduce:transition-none"
              >
                {item.label}
              </span>
              {item.active && <span aria-hidden="true" data-dot="" className="absolute -bottom-2 left-1/2 size-1 -translate-x-1/2 rounded-full bg-current opacity-70" />}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
