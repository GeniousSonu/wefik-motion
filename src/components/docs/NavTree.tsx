'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { categoryHref } from '@/catalog/href'
import type { NavGroup } from '@/catalog/navigation'
import { Icon } from './icons'
import { SectionSwitch } from './SectionSwitch'

type Item = NavGroup['items'][number]
/** A row in a section: a page, or a small label that says which kind the pages after it are. */
type Row = { kind: 'label'; label: string } | { kind: 'page'; item: Item }

/** How long a component is marked New after it joins. */
const NEW_DAYS = 7
const noChange = () => () => {}

/** Kind labels ride along as rows, so a section stays one flat list. */
function rows(items: Item[]): Row[] {
  const out: Row[] = []
  items.forEach((item, index) => {
    if (item.group && item.group !== items[index - 1]?.group) {
      out.push({ kind: 'label', label: item.group })
    }
    out.push({ kind: 'page', item })
  })
  return out
}

/** A section's name, which opens its category page. The guides have none, so theirs is plain text. */
function SectionHeading({ group, path }: { group: NavGroup; path: string | null }) {
  const id = `nav-${group.id}`
  // Stays under the filter while its own pages scroll past, so you always know which section you are in.
  const className = 'sticky top-26 z-10 flex h-8 items-center justify-between bg-bg px-3 text-[11px] font-semibold tracking-[0.14em] text-fg uppercase'
  const count = <span className="text-[10px] font-medium tracking-normal text-muted tabular-nums">{group.items.length}</span>
  if (group.items[0]?.href.startsWith('/docs/')) {
    return (
      <p id={id} className={className}>
        {group.label}
        {count}
      </p>
    )
  }
  const href = categoryHref(group.id as Parameters<typeof categoryHref>[0])
  return (
    <Link id={id} href={href} aria-current={path === href ? 'page' : undefined} className={`${className} group/heading rounded-md hover:bg-raised aria-[current=page]:bg-raised`}>
      <span className="flex items-center gap-1">
        {group.label}
        <Icon name="chevron" className="size-3 -rotate-90 text-muted transition-transform group-hover/heading:translate-x-0.5 motion-reduce:transition-none" />
      </span>
      {count}
    </Link>
  )
}

/** `action` sits beside the filter: the wide column puts its hide button there. */
export function NavTree({ groups, action }: { groups: NavGroup[]; action?: React.ReactNode }) {
  const path = usePathname()
  const [query, setQuery] = useState('')
  const filter = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLElement>(null)
  // Read in the browser, not at build time, so the badge lapses on its day without a new deploy.
  const today = useSyncExternalStore(noChange, () => new Date().toISOString().slice(0, 10), () => null)
  const isNew = (added?: string) => Boolean(today && added && Date.parse(today) - Date.parse(added) < NEW_DAYS * 86_400_000)

  const needle = query.trim().toLowerCase()
  const shown = needle
    ? groups
        .map((group) => ({ ...group, items: group.items.filter((item) => item.title.toLowerCase().includes(needle)) }))
        .filter((group) => group.items.length > 0)
    : groups

  // After a page change, bring the current page into view if it sits off screen.
  useEffect(() => {
    // Looks inside this list only: the phone drawer holds a second copy that is never on screen.
    // A frame later, once the column has its height; during hydration there may be nothing to scroll yet.
    const frame = requestAnimationFrame(() => list.current?.querySelector('[aria-current="page"]')?.scrollIntoView?.({ block: 'nearest' }))
    return () => cancelAnimationFrame(frame)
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
    <nav ref={list} aria-label="Documentation" >
      {/* Pinned to the top of the scrolling column, so the filter never leaves. */}
      <div className="sticky top-0 z-20 -mx-1 space-y-2 bg-bg px-1 pt-6 pb-2">
      <SectionSwitch path={path} />
      <div className="flex items-center gap-1.5">
      <div className="relative grow">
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
      {action}
      </div>
      </div>

      {shown.length === 0 && <p className="px-3 py-2 text-sm text-muted">No match for “{query.trim()}”.</p>}

      {shown.map((group) => (
        <div key={group.id} className="pb-3">
          {/* Stays under the filter while its own pages scroll past, so you always know which section you are in. */}
          <SectionHeading group={group} path={path} />
          <ul aria-labelledby={`nav-${group.id}`}>
            {rows(group.items).map((row) =>
              row.kind === 'label' ? (
                <li key={`label-${row.label}`}>
                  <p className="px-3 pt-2 pb-1 text-xs text-muted italic">{row.label}</p>
                </li>
              ) : (
                <li key={row.item.href}>
                  <Link
                    href={row.item.href}
                    aria-current={path === row.item.href ? 'page' : undefined}
                    className="flex h-8 scroll-mt-36 scroll-mb-10 items-center rounded-md px-3 text-sm text-muted transition-colors hover:bg-fg/5 hover:text-fg aria-[current=page]:bg-fg/10 aria-[current=page]:font-medium aria-[current=page]:text-fg"
                  >
                    <span className="flex-1">{row.item.title}</span>
                    {isNew(row.item.added) && (
                      <span className="ml-2 rounded-md bg-emerald-600/15 px-1.5 py-px text-[11px] leading-4 font-semibold text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-400">
                        New
                      </span>
                    )}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </div>
      ))}
    </nav>
  )
}
