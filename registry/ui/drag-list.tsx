'use client'

import { useId, useLayoutEffect, useRef, useState } from 'react'
import { animate, set } from '@/lib/wefik/wasp'
import { cn } from '@/lib/utils'

const CSS = `
.wefik-dlist { width: 100%; list-style: none; padding: 0; margin: 0; }
.wefik-dlist-item {
  display: flex; align-items: center; gap: 0.75rem;
  padding: 0.75rem 0.875rem; background: #fff; border: 1px solid #e5e7eb;
  border-radius: 0.625rem; cursor: grab; user-select: none;
  transition: box-shadow 0.15s, border-color 0.15s;
  position: relative;
}
.dark .wefik-dlist-item { background: #1c1c1c; border-color: #333; }
.wefik-dlist-item[data-dragging="true"] {
  box-shadow: 0 8px 24px rgb(0 0 0 / 0.14); z-index: 10; cursor: grabbing;
  border-color: #d1d5db; opacity: 0.9;
}
.wefik-dlist-handle { flex: none; display: grid; place-items: center; width: 2rem; height: 2rem; margin: -0.25rem 0 -0.25rem -0.375rem; border: 0; border-radius: 0.5rem; background: none; color: #737373; cursor: grab; touch-action: none; }
.dark .wefik-dlist-handle { color: #a3a3a3; }
.wefik-dlist-handle:focus-visible { outline: 2px solid #3b82f6; outline-offset: 0; }
.wefik-dlist-handle[aria-pressed="true"] { background: #3b82f6; color: #fff; }
.wefik-dlist-content { flex: 1; min-width: 0; font-size: 0.9rem; color: #111; }
.dark .wefik-dlist-content { color: #f0f0f0; }
.wefik-dlist-kbd { font-size: 0.75rem; color: #737373; white-space: nowrap; }
@media (prefers-reduced-motion: reduce) {
  .wefik-dlist-item, }
`

export interface DragListItem {
  id: string
  content: React.ReactNode
}

export type DragListProps = {
  /** The entries, in order. */
  items: DragListItem[]
  /** Called with the new order when an entry is put down somewhere else. */
  onChange?: (items: DragListItem[]) => void
  className?: string
  /** Name of the list for screen readers. */
  label?: string
}

/** A list put in order by mouse, finger or keyboard. The others make room while one is on its way. */
export function DragList({ items: given, onChange, className, label = 'Sortable list' }: DragListProps) {
  const uid = useId()
  const [seen, setSeen] = useState(given)
  const [items, setItems] = useState(given)
  const [held, setHeld] = useState<string | null>(null)
  const [grabbed, setGrabbed] = useState<string | null>(null)
  const [news, setNews] = useState('')
  const list = useRef<HTMLUListElement>(null)
  const pointer = useRef<{ id: string; from: number; by: number } | null>(null)
  const before = useRef(given)
  const tops = useRef(new Map<string, number>())
  // A new list from outside replaces the order here.
  if (seen !== given) {
    setSeen(given)
    setItems(given)
  }

  const rows = () => [...(list.current?.children ?? [])] as HTMLElement[]
  const rowOf = (id: string) => rows().find((row) => row.dataset.id === id)!

  const move = (id: string, by: -1 | 1) => {
    const at = items.findIndex((item) => item.id === id)
    if (!items[at + by]) return
    tops.current = new Map(rows().map((row) => [row.dataset.id!, row.offsetTop]))
    const next = [...items]
    ;[next[at], next[at + by]] = [next[at + by], next[at]]
    setItems(next)
    setNews(`Position ${at + by + 1} of ${items.length}`)
  }

  // Everything has changed places already; each row starts from where it was and slides over.
  useLayoutEffect(() => {
    for (const row of rows()) {
      const id = row.dataset.id!
      const jump = (tops.current.get(id) ?? row.offsetTop) - row.offsetTop
      if (!jump) continue
      const own = pointer.current
      if (own?.id === id) {
        // The one in the hand stays under the hand.
        own.from -= jump
        own.by += jump
        set(row, { y: own.by })
      } else animate(row, { y: [jump, 0] }, { duration: 0.28, ease: 'out' })
    }
    tops.current = new Map()
  }, [items])

  const down = (event: React.PointerEvent<HTMLLIElement>, id: string) => {
    // A finger scrolls the page unless it starts on the handle.
    if (event.button || (event.pointerType === 'touch' && !(event.target as Element).closest('.wefik-dlist-handle'))) return
    event.currentTarget.setPointerCapture(event.pointerId)
    pointer.current = { id, from: event.clientY, by: 0 }
    before.current = items
    setHeld(id)
  }
  const drag = (event: React.PointerEvent<HTMLLIElement>, id: string) => {
    const own = pointer.current
    if (!own || own.id !== id || tops.current.size) return
    own.by = event.clientY - own.from
    const row = event.currentTarget
    set(row, { y: own.by })
    const middle = row.offsetTop + own.by + row.offsetHeight / 2
    const [above, below] = [row.previousElementSibling, row.nextElementSibling] as (HTMLElement | null)[]
    if (above && middle < above.offsetTop + above.offsetHeight / 2) move(id, -1)
    else if (below && middle > below.offsetTop + below.offsetHeight / 2) move(id, 1)
  }
  const drop = () => {
    const own = pointer.current
    if (!own) return
    pointer.current = null
    setHeld(null)
    animate(rowOf(own.id), { y: [own.by, 0] }, { ease: 'spring(420, 34)' })
    if (items !== before.current) onChange?.(items)
  }

  const press = (event: React.KeyboardEvent, id: string) => {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault()
      if (grabbed === id) {
        setGrabbed(null)
        setNews('Put down')
        if (items !== before.current) onChange?.(items)
      } else {
        before.current = items
        setGrabbed(id)
        setNews('Picked up. Arrow keys move it, Space puts it down, Escape puts it back.')
      }
    } else if (grabbed === id && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
      event.preventDefault()
      move(id, event.key === 'ArrowUp' ? -1 : 1)
    } else if (grabbed === id && event.key === 'Escape') {
      setGrabbed(null)
      setItems(before.current)
      setNews('Put back')
    }
  }

  return (
    <>
      <style href="wefik-drag-list" precedence="default">{CSS}</style>
      <span className="sr-only" role="status">
        {news}
      </span>
      <span hidden id={`${uid}-move`}>
        Move
      </span>
      <ul ref={list} aria-label={label} className={cn('wefik-dlist relative flex flex-col gap-2', className)} data-slot="drag-list">
        {items.map((item) => (
          <li
            key={item.id}
            data-id={item.id}
            className="wefik-dlist-item"
            data-dragging={held === item.id || undefined}
            onPointerDown={(event) => down(event, item.id)}
            onPointerMove={(event) => drag(event, item.id)}
            onPointerUp={drop}
            onPointerCancel={drop}
          >
            <button
              type="button"
              className="wefik-dlist-handle"
              aria-labelledby={`${uid}-move ${uid}-${item.id}`}
              aria-pressed={grabbed === item.id}
              onKeyDown={(event) => press(event, item.id)}
              onBlur={() => {
                if (grabbed !== item.id) return
                setGrabbed(null)
                if (items !== before.current) onChange?.(items)
              }}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                <path d="M4 5h8M4 8h8M4 11h8" />
              </svg>
            </button>
            <span id={`${uid}-${item.id}`} className="wefik-dlist-content">
              {item.content}
            </span>
          </li>
        ))}
      </ul>
    </>
  )
}
