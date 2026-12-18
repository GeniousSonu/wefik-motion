'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import type { NavGroup } from '@/catalog/navigation'
import { Icon } from './icons'

type Item = NavGroup['items'][number]
/** A row in a group's tree: a page, or a small label that says which kind the pages after it are. */
type Row = { kind: 'label'; label: string; count: number } | { kind: 'page'; item: Item }

/** Section labels ride along as rows, so a group stays one flat tree with a single rail. */
function rows(items: Item[]): Row[] {
  const out: Row[] = []
  items.forEach((item, index) => {
    if (item.group && item.group !== items[index - 1]?.group) {
      out.push({ kind: 'label', label: item.group, count: items.filter((other) => other.group === item.group).length })
    }
    out.push({ kind: 'page', item })
  })
  return out
}

export function NavTree({ groups }: { groups: NavGroup[] }) {
  const path = usePathname()
  const [query, setQuery] = useState('')
  // The group a person opened or closed by hand, kept only for the page they did it on.
  const [chosen, setChosen] = useState<{ path: string | null; id: string | null } | null>(null)
  const filter = useRef<HTMLInputElement>(null)

  // A category page ("/components/category/inputs") opens its own group, though it is not one of its pages.
  const category = path?.match(/^\/components\/category\/([^/]+)/)?.[1]
  const holding =
    groups.find((group) => group.items.some((item) => item.href === path))?.id ??
    groups.find((group) => group.id === category)?.id ??
    null
  // One group is open at a time: the one with the current page, unless a person picked another.
  const openId = chosen && chosen.path === path ? chosen.id : holding

  // "Inputs / Range": where the current page lives, shown under the filter.
  const here = (() => {
    const group = groups.find((entry) => entry.id === holding)
    const item = group?.items.find((entry) => entry.href === path)
    return group && item ? [group.label, item.group].filter(Boolean).join(' / ') : null
  })()

  const needle = query.trim().toLowerCase()
  const shown = needle
    ? groups
        .map((group) => ({ ...group, items: group.items.filter((item) => item.title.toLowerCase().includes(needle)) }))
        .filter((group) => group.items.length > 0)
    : groups

  // After a page change, bring the current page into view if it sits off screen.
  useEffect(() => {
    document.querySelector('nav[aria-label="Documentation"] [aria-current="page"]')?.scrollIntoView?.({ block: 'nearest' })
  }, [path])

  // "/" jumps to the filter, as long as the person is not already typing somewhere.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (event.key !== '/' || event.metaKey || event.ctrlKey || target?.closest('input, textarea, select, [contenteditable]')) return
      event.preventDefault()
      filter.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <nav aria-label="Documentation" className="space-y-1">
      {/* Pinned to the top of the scrolling column, so the filter and the "you are here" line never leave. */}
      <div className="sticky top-0 z-10 -mx-1 mb-1 bg-bg px-1 pt-6 pb-2">
      <div className="relative">
        <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted" />
        <input
          ref={filter}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              setQuery('')
              event.currentTarget.blur()
            }
          }}
          placeholder="Filter…"
          aria-label="Filter the list"
          className="h-8 w-full rounded-md border border-border bg-transparent pr-8 pl-8 text-sm text-fg placeholder:text-muted focus:border-accent/60 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        <kbd className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 rounded border border-border px-1.5 text-[10px] leading-4 text-muted">
          /
        </kbd>
      </div>
      {here && !needle && (
        <p className="mt-2 flex items-center gap-1.5 truncate px-1 text-[11px] text-muted">
          <span className="size-1.5 shrink-0 rounded-full bg-fg/50" />
          {here}
        </p>
      )}
      </div>

      {shown.length === 0 && <p className="px-3 py-2 text-sm text-muted">No match for “{query.trim()}”.</p>}

      {shown.map((group) => {
        // A filter opens every group that still has a match.
        const open = needle ? true : openId === group.id
        return (
          <div key={group.id}>
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setChosen({ path, id: open ? null : group.id })}
              className="flex h-8 w-full cursor-pointer items-center gap-2.5 rounded-md px-3 text-left text-sm font-medium transition-colors hover:bg-raised"
            >
              <Icon name={group.id} />
              <span className="flex-1">{group.label}</span>
              <span className="text-[10px] text-muted tabular-nums">{group.items.length}</span>
              <Icon name="chevron" className={`size-3.5 text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>
            {open && (
              <ul className="mt-1 mb-2 ml-[1.1rem] border-l border-fg/20 pl-2">
                {rows(group.items).map((row) =>
                  row.kind === 'label' ? (
                    <li key={`label-${row.label}`}>
                      <p className="flex h-8 items-center gap-2 px-3 text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">
                        {row.label}
                        <span className="rounded-full bg-fg/10 px-1.5 text-[10px] leading-4 font-medium tracking-normal tabular-nums">
                          {row.count}
                        </span>
                      </p>
                    </li>
                  ) : (
                    <li key={row.item.href}>
                      <Link
                        href={row.item.href}
                        aria-current={path === row.item.href ? 'page' : undefined}
                        className="flex h-8 items-center rounded-md px-3 text-sm text-muted transition-colors hover:bg-fg/5 hover:text-fg aria-[current=page]:bg-fg/10 aria-[current=page]:font-medium aria-[current=page]:text-fg"
                      >
                        <span className="flex-1">{row.item.title}</span>
                        {row.item.fresh && (
                          <span className="ml-2 rounded-md bg-emerald-600/15 px-1.5 py-px text-[11px] leading-4 font-semibold text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-400">
                            New
                          </span>
                        )}
                      </Link>
                    </li>
                  ),
                )}
              </ul>
            )}
          </div>
        )
      })}
    </nav>
  )
}
