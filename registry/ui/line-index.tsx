'use client'

import { useMemo, useRef, useState } from 'react'
import { LineFigure, type LineFigureProps } from '@/components/ui/line-figure'
import { Cam, clamp, disposer, facing, fit, mk, pointer, prism, proj, put, register, rings, solid, spring, stepS, unproj, type Mount, type Point, type Stop } from '@/lib/wefik/iso'
import { cn } from '@/lib/utils'

export interface LineIndexItem {
  label: string
  href: string
}

export type LineIndexProps = Omit<LineFigureProps, 'autoplay'> & {
  items: LineIndexItem[]
  /** The section you are on. Its divider stands a little proud at rest. */
  current?: number
}

/* A file drawer of tabbed dividers. The one you point at is drawn up out of the row. */
const PITCH = 34, THICK = 4, HALF = 52, TALL = 56, TAB = 30, LIFT = 26

/** What the drawing and the links under it say to each other. */
type Bridge = { show: (index: number | null) => void }

function drawer(count: number, current: number, bridge: Bridge, pointed: (index: number | null) => void): Mount {
  return ({ stage, svg, read }, value) => {
    const bag = disposer()
    const C = Cam(45, 0.5, 1.2)
    const end = count * PITCH
    fit(C, [[-12, -HALF - 10, -12], [end + 12, HALF + 10, -12], [end + 12, -HALF - 10, 0], [-12, HALF + 10, 0], [0, 0, TALL + LIFT * 1.6 + 12]], 200, 162)
    const P = proj(C), front = facing(C)
    let gain = value, at: number | null = null

    const g = mk('g', {}, svg)
    const [floor, inner] = rings(-12, -HALF - 10, end + 12, HALF + 10, 12, 2.4)
    put(solid(g), prism(P, front, floor, inner, -12, 0))

    // Back to front, so nearer dividers cover the ones behind.
    const cards = Array.from({ length: count }, (_, k) => ({ k, sp: spring(0), body: solid(g), tab: solid(g) }))

    function draw(card: (typeof cards)[number]) {
      const m = clamp(card.sp.x, 0, 1)
      const x = card.k * PITCH + PITCH / 2, z = m * LIFT * (0.4 + gain)
      const [body, bodyIn] = rings(x - THICK / 2, -HALF, x + THICK / 2, HALF, 2, 0.8)
      put(card.body, prism(P, front, body, bodyIn, z, z + TALL))
      // Tabs are staggered across the drawer so each one can be seen.
      const v = -HALF + 6 + ((HALF * 2 - TAB - 12) * (card.k % 3)) / 2
      const [tab, tabIn] = rings(x - THICK / 2, v, x + THICK / 2, v + TAB, 2, 0.8)
      put(card.tab, prism(P, front, tab, tabIn, z + TALL, z + TALL + 11))
    }

    const board = register(stage, (dt) => {
      let moving = false
      for (const card of cards) {
        if (stepS(card.sp, dt)) moving = true
        draw(card)
      }
      return moving
    })
    bag.add(board.unregister)

    function retarget() {
      const pick = at ?? current
      for (const card of cards) {
        card.sp.t = card.k === pick ? (at === null ? 0.45 : 1) : at !== null && Math.abs(card.k - at) === 1 ? 0.2 : 0
        for (const el of [card.body.sil, card.tab.sil]) el.classList.toggle('hi', card.k === pick)
      }
      read.textContent = at === null ? 'rest' : `section ${at + 1}`
      board.wake()
    }
    bridge.show = (index) => {
      at = index
      retarget()
    }
    retarget()
    bag.add(
      pointer(stage, {
        // Picked from the floor, which never moves, so a rising card cannot slip out from under the pointer.
        move: (p: Point) => {
          at = clamp(Math.floor(unproj(C, p[0], p[1], TALL / 2)[0] / PITCH), 0, count - 1)
          pointed(at)
          retarget()
        },
        leave: () => {
          at = null
          pointed(null)
          retarget()
        },
      }),
    )
    bag.add(() => {
      bridge.show = () => {}
      svg.replaceChildren()
    })
    return {
      set: (next) => {
        gain = next
        board.wake()
      },
      destroy: bag.dispose,
    }
  }
}

const tour: Stop[] = [[130, 140], [200, 170], [270, 205], null]

/** Navigation drawn as a drawer of dividers: pointing at a link, or at the drawing, draws that section up. */
export function LineIndex({ items, current = 0, className, ...props }: LineIndexProps) {
  const [pointed, setPointed] = useState<number | null>(null)
  const links = useRef<(HTMLAnchorElement | null)[]>([])
  // The drawing fills in `show` when it mounts, so the links can drive it.
  const [bridge] = useState<Bridge>(() => ({ show: () => {} }))
  // Rebuilt only when the number of sections or the current one changes.
  const mount = useMemo(() => drawer(items.length, current, bridge, setPointed), [items.length, current, bridge])

  const point = (index: number | null) => {
    setPointed(index)
    bridge.show(index)
  }

  return (
    <nav aria-label="Sections" className={cn('w-full', className)}>
      <div onClick={() => pointed !== null && links.current[pointed]?.click()} className={cn(pointed !== null && 'cursor-pointer')}>
        <LineFigure {...props} autoplay={false} name="Section drawer" mount={mount} range={[0.3, 0.55, 0.8]} tour={tour} />
      </div>
      <ul className="flex flex-wrap justify-center gap-1">
        {items.map((item, index) => (
          <li key={item.label}>
            <a
              ref={(node) => {
                links.current[index] = node
              }}
              href={item.href}
              aria-current={index === current ? 'page' : undefined}
              onPointerEnter={() => point(index)}
              onPointerLeave={() => point(null)}
              onFocus={() => point(index)}
              onBlur={() => point(null)}
              className={cn('block rounded-full border px-3 py-1 text-sm focus-visible:outline-2 focus-visible:outline-[#65a30d]', (pointed ?? current) === index ? 'border-current' : 'border-transparent')}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
