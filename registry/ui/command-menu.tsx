'use client'

import { useEffect, useId, useRef, useState } from 'react'

const css = `
.wefik-cmd-dialog::backdrop { background: rgb(0 0 0 / 0.45); }
.wefik-cmd-dialog {
  position: fixed; inset: 12vh 0 auto; margin: 0 auto; padding: 0; color: inherit;
  width: min(640px, calc(100vw - 32px)); max-height: 76vh; background: var(--cmd-bg, #fff);
  border-radius: 20px; overflow: hidden;
  box-shadow: 0 24px 80px color-mix(in srgb, #000 24%, transparent);
  border: 1px solid color-mix(in srgb, currentColor 8%, transparent);
}
.dark .wefik-cmd-dialog { --cmd-bg: #111; }
.wefik-cmd-input-row { display: flex; align-items: center; gap: 10px; padding: 16px 20px; border-bottom: 1px solid color-mix(in srgb, currentColor 8%, transparent); }
.wefik-cmd-input { flex: 1; border: none; background: none; font: inherit; font-size: 1rem; color: inherit; outline: none; min-width: 0; }
.wefik-cmd-input::placeholder { opacity: 0.35; }
.wefik-cmd-esc { font-size: 0.6875rem; font-weight: 600; padding: 2px 6px; border-radius: 5px; border: 1.5px solid color-mix(in srgb, currentColor 20%, transparent); opacity: 0.75; white-space: nowrap; }
.wefik-cmd-list { max-height: 400px; overflow-y: auto; padding: 8px; }
.wefik-cmd-group-label { font-size: 0.6875rem; font-weight: 700; text-transform: uppercase; letter-spacing: .07em; opacity: 0.4; padding: 10px 12px 4px; }
.wefik-cmd-item {
  display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 10px;
  cursor: pointer; font-size: 0.875rem; font-weight: 500; color: inherit;
  transition: background 0.1s;
}
.wefik-cmd-item[data-selected="true"] { background: color-mix(in srgb, currentColor 10%, transparent); }
.wefik-cmd-item-icon { width: 18px; height: 18px; opacity: 0.6; flex-shrink: 0; }
.wefik-cmd-item-label { flex: 1; }
.wefik-cmd-item-keys { display: flex; gap: 3px; }
.wefik-cmd-key { font-size: 0.6875rem; font-weight: 600; padding: 2px 5px; border-radius: 4px; border: 1px solid color-mix(in srgb, currentColor 20%, transparent); opacity: 0.6; }
.wefik-cmd-empty { padding: 32px; text-align: center; opacity: 0.4; font-size: 0.875rem; }
.wefik-cmd-trigger {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 8px 14px; border-radius: 10px; border: 1.5px solid color-mix(in srgb, currentColor 16%, transparent);
  background: none; cursor: pointer; font: inherit; font-size: 0.875rem; font-weight: 500;
  color: inherit; transition: background 0.15s;
}
.wefik-cmd-trigger:hover { background: color-mix(in srgb, currentColor 5%, transparent); }
.wefik-cmd-trigger:focus-visible { outline: 2px solid #3b82f6; outline-offset: 2px; }
`

/** Fuzzy match: score > 0 means match, higher is better. */
function fuzzy(query: string, str: string): number {
  if (!query) return 1
  const q = query.toLowerCase()
  const s = str.toLowerCase()
  if (s.includes(q)) return 2
  let qi = 0
  for (let si = 0; si < s.length && qi < q.length; si++) {
    if (s[si] === q[qi]) qi++
  }
  return qi === q.length ? 1 : 0
}

export type CommandItem = {
  id: string
  label: string
  group?: string
  icon?: React.ReactNode
  keys?: string[]
  onSelect?: () => void
}

export type CommandMenuProps = {
  items: CommandItem[]
  triggerLabel?: string
  placeholder?: string
  emptyText?: string
}

/** Searchable command palette in a native dialog, with fuzzy match, groups, and keyboard navigation. */
export function CommandMenu({ items, triggerLabel = 'Open command menu', placeholder = 'Search commands…', emptyText = 'No commands found' }: CommandMenuProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [cursor, setCursor] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const uid = useId()

  const filtered = query
    ? items.filter((it) => fuzzy(query, it.label) > 0)
    : items

  const groups = Array.from(new Set(filtered.map((it) => it.group ?? ''))).filter(Boolean)
  const ungrouped = filtered.filter((it) => !it.group)

  const flatItems = [
    ...ungrouped,
    ...groups.flatMap((g) => filtered.filter((it) => it.group === g)),
  ]

  const openMenu = () => {
    setQuery('')
    setCursor(0)
    setOpen(true)
  }
  const closeMenu = () => {
    // Closed before it is taken away: that is what sends focus back to where it was.
    dialog.current?.close?.()
    setOpen(false)
  }
  const selectItem = (item: CommandItem) => {
    closeMenu()
    item.onSelect?.()
  }

  // A modal dialog keeps the keyboard inside, makes the page behind it inert and gives focus back when it closes.
  useEffect(() => {
    const element = dialog.current
    if (open && element && !element.open) element.showModal?.()
  }, [open])

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setCursor((c) => Math.min(c + 1, flatItems.length - 1)) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setCursor((c) => Math.max(c - 1, 0)) }
    if (e.key === 'Enter' && flatItems[cursor]) { e.preventDefault(); selectItem(flatItems[cursor]) }
    if (e.key === 'Escape') closeMenu()
  }

  // Global shortcut: Cmd/Ctrl+K
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'k') return
      e.preventDefault()
      setQuery('')
      setCursor(0)
      setOpen(true)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const renderItems = (list: CommandItem[]) =>
    list.map((item) => {
      const globalIdx = flatItems.indexOf(item)
      return (
        <div
          key={item.id}
          id={`${uid}-item-${item.id}`}
          className="wefik-cmd-item"
          data-selected={globalIdx === cursor}
          role="option"
          aria-selected={globalIdx === cursor}
          onMouseEnter={() => setCursor(globalIdx)}
          onClick={() => selectItem(item)}
        >
          {item.icon && <span className="wefik-cmd-item-icon">{item.icon}</span>}
          <span className="wefik-cmd-item-label">{item.label}</span>
          {item.keys && (
            <span className="wefik-cmd-item-keys" aria-label={`Keyboard shortcut: ${item.keys.join(' ')}`}>
              {item.keys.map((k, ki) => <kbd key={ki} className="wefik-cmd-key">{k}</kbd>)}
            </span>
          )}
        </div>
      )
    })

  return (
    <>
      <style href="wefik-command-menu" precedence="default">{css}</style>
      <button type="button" className="wefik-cmd-trigger" onClick={openMenu} aria-keyshortcuts="Control+k Meta+k">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
          <circle cx="6.5" cy="6.5" r="4.5" /><path d="M13 13l-3-3" />
        </svg>
        {triggerLabel}
        <span className="wefik-cmd-esc">⌘K</span>
      </button>
      {open && (
        <dialog
          ref={dialog}
          aria-label="Command menu"
          className="wefik-cmd-dialog"
          onKeyDown={onKeyDown}
          onClose={closeMenu}
          // The backdrop belongs to the dialog itself; everything else is a child of it.
          onClick={(e) => { if (e.target === e.currentTarget) closeMenu() }}
        >
            <div className="wefik-cmd-input-row">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
                <circle cx="6.5" cy="6.5" r="4.5" /><path d="M13 13l-3-3" />
              </svg>
              <input
                autoFocus
                className="wefik-cmd-input"
                placeholder={placeholder}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setCursor(0)
                }}
                aria-controls={`${uid}-list`}
                aria-activedescendant={flatItems[cursor] ? `${uid}-item-${flatItems[cursor].id}` : undefined}
                role="combobox"
                aria-expanded="true"
                aria-label={placeholder}
                aria-autocomplete="list"
              />
              <span className="wefik-cmd-esc" aria-hidden="true">esc</span>
            </div>
            <div id={`${uid}-list`} role="listbox" className="wefik-cmd-list" aria-label="Commands">
              {flatItems.length === 0 && <div className="wefik-cmd-empty">{emptyText}</div>}
              {ungrouped.length > 0 && renderItems(ungrouped)}
              {groups.map((group) => (
                <div key={group}>
                  <div className="wefik-cmd-group-label">{group}</div>
                  {renderItems(filtered.filter((it) => it.group === group))}
                </div>
              ))}
            </div>
        </dialog>
      )}
    </>
  )
}
