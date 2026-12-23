'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { componentHref } from '@/catalog/href'
import { labelOf, searchCatalog, type SearchItem } from '@/lib/search'
import { Icon } from './icons'

/** The results under their headings; `flat` is the order on screen, which the arrow keys follow. */
function grouped(query: string, items: SearchItem[]) {
  const found = searchCatalog(query, items)
  const groups = [...new Set(found.map((item) => item.category))].map((category) => ({
    category,
    items: found.filter((item) => item.category === category),
  }))
  return { groups, flat: groups.flatMap((group) => group.items) }
}

/** `source` is a file with the full list, fetched when the box is first opened and used in place of `items`. */
export function SearchDialog({ items: given, source }: { items: SearchItem[]; source?: string }) {
  const router = useRouter()
  // A native modal dialog traps focus, closes on Escape and gives focus back.
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')
  const [loaded, setLoaded] = useState<SearchItem[] | null>(null)
  const asked = useRef<Promise<SearchItem[] | null> | null>(null)
  const items = loaded ?? given
  const [active, setActive] = useState(0)
  const { groups, flat: results } = grouped(query, items)

  const load = useCallback(() => {
    if (!source || asked.current) return
    asked.current = fetch(source)
      .then((response) => response.json())
      .then((list: SearchItem[]) => {
        setLoaded(list)
        return list
      })
      // Offline or blocked: the short list still works, and opening again tries again.
      .catch(() => (asked.current = null))
  }, [source])
  const open = useCallback(() => {
    load()
    if (!dialog.current?.open) dialog.current?.showModal()
  }, [load])

  // Keeps the highlighted row in view while moving with the keyboard.
  const activeName = results[active]?.name
  useEffect(() => {
    if (dialog.current?.open) document.getElementById(`search-${activeName}`)?.scrollIntoView?.({ block: 'nearest' })
  }, [activeName])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey)) {
        event.preventDefault()
        open()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const go = (item: SearchItem | undefined) => {
    if (!item) return
    dialog.current?.close()
    router.push(item.href ?? componentHref(item))
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        // A head start: the list is usually here before the click is.
        onPointerEnter={load}
        aria-keyshortcuts="Meta+K Control+K"
        className="flex h-8 items-center gap-2 rounded-lg px-2.5 whitespace-nowrap text-muted transition-colors hover:bg-raised hover:text-fg lg:w-40 lg:pr-1"
      >
        <Icon name="search" className="size-4" />
        <span className="sr-only md:not-sr-only">Search</span>
        <kbd aria-hidden="true" className="ml-auto hidden h-6 items-center gap-1 rounded-md border border-border bg-bg px-1.5 font-sans text-xs font-medium lg:inline-flex">
          <Icon name="command" className="size-3" />K
        </kbd>
      </button>
      <dialog
        ref={dialog}
        aria-label="Search components"
        onClose={(event) => {
          event.currentTarget.querySelector('input')!.value = ''
          setQuery('')
          setActive(0)
        }}
        onClick={(event) => event.target === dialog.current && dialog.current?.close()}
        className="mx-auto mt-[12vh] w-[min(36rem,92vw)] rounded-2xl border border-border bg-surface p-1.5 text-fg shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-md"
      >
        <div className="flex h-11 items-center gap-2.5 rounded-xl bg-raised px-3.5">
          <Icon name="search" className="size-4 shrink-0 text-muted" />
          <input
            type="text"
            role="combobox"
            aria-label="Search components"
            aria-expanded="true"
            aria-controls="search-results"
            aria-activedescendant={results[active] ? `search-${results[active].name}` : undefined}
            placeholder="Search components, tools, guides…"
            // Uncontrolled: while the page is still loading React can lag behind, and must not undo typing.
            defaultValue=""
            onChange={(event) => {
              setQuery(event.target.value)
              setActive(0)
            }}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault()
                const step = event.key === 'ArrowDown' ? 1 : -1
                setActive((current) => (current + step + results.length) % Math.max(results.length, 1))
              }
              if (event.key !== 'Enter') return
              const typed = event.currentTarget.value
              if (loaded || !asked.current) return go(grouped(typed, items).flat[active])
              // Quicker than the list: go as soon as it is here, unless the box was closed in the meantime.
              void asked.current.then((list) => dialog.current?.open && go(grouped(typed, list ?? given).flat[0]))
            }}
            // The box is the only thing to type in, so the caret is the focus mark.
            className="min-w-0 flex-1 bg-transparent text-base outline-none focus-visible:outline-none!"
          />
        </div>
        <ul id="search-results" role="listbox" aria-label="Results" className="no-scrollbar max-h-[min(26rem,60vh)] overflow-y-auto">
          {groups.map((group) => (
            <li key={group.category} role="group" aria-label={labelOf(group.category)}>
              <span aria-hidden="true" className="block px-3 pt-3.5 pb-1.5 text-xs font-medium text-muted">
                {labelOf(group.category)}
              </span>
              <ul role="presentation">
                {group.items.map((item) => {
                  const index = results.indexOf(item)
                  return (
                    <li
                      key={item.name}
                      id={`search-${item.name}`}
                      role="option"
                      aria-selected={index === active}
                      onClick={() => go(item)}
                      onMouseMove={() => setActive(index)}
                      className="group flex h-10 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium aria-selected:bg-raised"
                    >
                      <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-md bg-raised text-muted group-aria-selected:bg-fg/10">
                        <Icon name={item.category} className="size-3.5" />
                      </span>
                      <span className="truncate">{item.title}</span>
                      {index === active && (
                        <span aria-hidden="true" className="ml-auto text-muted">
                          ↵
                        </span>
                      )}
                    </li>
                  )
                })}
              </ul>
            </li>
          ))}
        </ul>
        {!results.length && <p className="px-3 py-4 text-sm text-muted">{source && !loaded ? 'Loading the library…' : 'Nothing matches that.'}</p>}
      </dialog>
    </>
  )
}
