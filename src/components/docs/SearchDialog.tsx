'use client'

import dynamic from 'next/dynamic'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { componentHref } from '@/catalog/href'
import { useMediaQuery } from '@/hooks/wefik/use-media-query'
import { installCommand, packageManagers } from '@/lib/install-command'
import { labelOf, searchCatalog, type SearchItem } from '@/lib/search'
import { Icon } from './icons'
import { useChoice } from './use-choice'

// Every page has this box, so what runs the previews only comes once the box is opened.
const SearchPreview = dynamic(() => import('./SearchPreview'), { ssr: false, loading: () => <span aria-hidden="true" className="preview-wait rounded-xl" /> })

/** With nothing typed: the start of every kind, so the list is a menu and not the whole library. */
const START = 4
const never = () => () => {}
const canInstall = (item?: SearchItem) => Boolean(item && (item.live || item.category === 'blocks' || item.category === 'landing-pages'))

/** The results under their headings; `flat` is the order on screen, which the arrow keys follow. */
function grouped(query: string, items: SearchItem[]) {
  const typed = Boolean(query.trim())
  // Sections of a guide only make sense as answers.
  const found = searchCatalog(query, typed ? items : items.filter((item) => !item.href?.includes('#')))
  // It opens on things that move. What is typed decides the order from then on.
  if (!typed) found.sort((a, b) => Number(Boolean(b.live)) - Number(Boolean(a.live)))
  const groups = [...new Set(found.map((item) => item.category))].map((category) => ({
    category,
    items: found.filter((item) => item.category === category).slice(0, typed ? undefined : START),
  }))
  return { groups, flat: groups.flatMap((group) => group.items) }
}

/** Hiding the preview would not stop it from running, so on a narrow screen it is not there at all. */
const Beside = ({ item }: { item: SearchItem }) => (useMediaQuery('(min-width: 48rem)') ? <SearchPreview item={item} /> : null)

/** `source` is a file with the full list, fetched when the box is first opened and used in place of `items`. */
export function SearchDialog({ items: given, source, base = '' }: { items: SearchItem[]; source?: string; /** The address components are installed from. */ base?: string }) {
  const router = useRouter()
  // A native modal dialog traps focus, closes on Escape and gives focus back.
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')
  const [loaded, setLoaded] = useState<SearchItem[] | null>(null)
  const asked = useRef<Promise<SearchItem[] | null> | null>(null)
  const items = loaded ?? given
  const [active, setActive] = useState(0)
  const [opened, setOpened] = useState(false)
  const apple = useSyncExternalStore(never, () => /Mac|iP/.test(navigator.platform), () => false)
  const [copied, setCopied] = useState('')
  const [manager] = useChoice('wefik-package-manager', packageManagers)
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
    setOpened(true)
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

  const chosen = results[active]
  const installable = canInstall(chosen)
  const copy = async () => {
    if (!chosen || !installable) return
    try {
      await navigator.clipboard.writeText(installCommand(chosen.name, manager, base || location.origin))
      setCopied(chosen.name)
    } catch {
      setCopied('')
    }
  }
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(''), 2000)
    return () => clearTimeout(timer)
  }, [copied])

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
        <span className="sr-only lg:not-sr-only">Search</span>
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
          setOpened(false)
        }}
        onClick={(event) => event.target === dialog.current && dialog.current?.close()}
        className="mx-auto mt-[8vh] w-[min(36rem,92vw)] rounded-2xl md:w-[min(64rem,94vw)] border border-border bg-surface p-1.5 text-fg shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-md"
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
              // The copy keys copy the command, unless there is text picked out in the box to copy.
              if (event.key.toLowerCase() === 'c' && (event.ctrlKey || event.metaKey) && event.currentTarget.selectionStart === event.currentTarget.selectionEnd && installable) {
                event.preventDefault()
                void copy()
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
        <div className="md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-3">
          <div className="min-w-0">
            <ul id="search-results" role="listbox" aria-label="Results" className="no-scrollbar max-h-[min(28rem,60vh)] overflow-y-auto md:h-[min(32rem,66vh)] md:max-h-none">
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
          </div>
          {/* Wide enough for both: the chosen one runs beside the list. */}
          <div className="hidden min-w-0 pt-3 pr-1.5 pb-1 md:block md:h-[min(32rem,66vh)]">{opened && chosen && <Beside item={chosen} />}</div>
        </div>
        <div className="mt-1.5 flex min-h-11 items-center justify-between gap-3 border-t border-border px-2 pt-1.5 text-xs text-muted">
          <span aria-hidden="true" className="hidden items-center gap-4 sm:flex">
            <span>↑↓ to choose</span>
            <span>↵ to open</span>
          </span>
          <span role="status" className="sr-only">
            {copied ? 'Install command copied' : ''}
          </span>
          {installable && (
            <button type="button" onClick={copy} className="ml-auto inline-flex min-h-9 min-w-0 items-center gap-2 rounded-lg bg-fg px-3 text-sm font-medium text-bg transition-opacity hover:opacity-85">
              <Icon name={copied === chosen?.name ? 'check' : 'copy'} className="size-3.5" />
              {/* Without the preview beside it, the button says itself what it copies. */}
              <span className="truncate">
                {copied === chosen?.name ? (
                  'Copied'
                ) : (
                  <>
                    Copy <span className="md:hidden">{chosen?.title}</span>
                    <span className="hidden md:inline">
                      install command<span className="sr-only"> for {chosen?.title}</span>
                    </span>
                  </>
                )}
              </span>
              <kbd aria-hidden="true" className="hidden items-center font-sans text-xs opacity-70 md:inline-flex">
                {apple ? '⌘' : 'Ctrl'} C
              </kbd>
            </button>
          )}
        </div>
      </dialog>
    </>
  )
}
