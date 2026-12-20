'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef, useSyncExternalStore } from 'react'
import type { NavGroup } from '@/catalog/navigation'
import { Drawer } from './Drawer'
import { Icon } from './icons'
import { NavTree } from './NavTree'
import { Tooltip } from './Tooltip'

const KEY = 'wefik-sidebar'
const listeners = new Set<() => void>()
// Stands in where the browser blocks storage.
let fallback = false

function readHidden() {
  try {
    return localStorage.getItem(KEY) === 'hidden'
  } catch {
    return fallback
  }
}

function setHidden(hidden: boolean) {
  fallback = hidden
  try {
    localStorage.setItem(KEY, hidden ? 'hidden' : 'shown')
  } catch {}
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const toggleClass = 'grid size-8 shrink-0 cursor-pointer place-items-center rounded-md border border-border text-muted transition-colors hover:bg-raised hover:text-fg'

/** A column on wide screens, which can be hidden; on a phone, a panel behind an icon at the top of the page. */
export function Sidebar({ groups }: { groups: NavGroup[] }) {
  const path = usePathname()
  const docs = path?.startsWith('/docs') ?? false
  const backgrounds = path?.startsWith('/backgrounds') ?? false
  // Component pages list components only; guide pages need the guides as well.
  const listed = path?.startsWith('/components') ? groups.filter((group) => group.id !== 'start') : groups

  // The server cannot know the choice, so it always draws the column.
  const hidden = useSyncExternalStore(subscribe, readHidden, () => false)
  // "[" hides or shows the column, as long as the person is not typing somewhere.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (event.key !== '[' || event.repeat || event.metaKey || event.ctrlKey || event.altKey || target?.closest('input, textarea, select, [contenteditable]')) return
      event.preventDefault()
      setHidden(!readHidden())
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  // After a press, focus moves to the button that undoes it; on page load it is left alone.
  const pressed = useRef(false)
  const takeFocus = (button: HTMLButtonElement | null) => {
    if (button && pressed.current) {
      pressed.current = false
      button.focus()
    }
  }
  const toggle = (label: string, next: boolean) => (
    // The label opens towards the page: right of the lone button, and leftwards at the column's edge.
    <Tooltip
      side={next ? 'bottom-end' : 'right'}
      label={
        <>
          {label}
          {/* Boxed like a key, so it reads as the shortcut and not as a stray character. */}
          <kbd className="ml-2 rounded border border-bg/30 px-1.5 font-sans">[</kbd>
        </>
      }
    >
      <button
        ref={takeFocus}
        type="button"
        aria-label={label}
        aria-keyshortcuts="["
        onClick={() => {
          pressed.current = true
          setHidden(next)
        }}
        className={toggleClass}
      >
        <Icon name="panel" />
      </button>
    </Tooltip>
  )

  return (
    <>
      <div className="px-4 pt-4 md:hidden">
        <Drawer
          trigger={docs ? 'Browse docs' : backgrounds ? 'Browse backgrounds' : 'Browse components'}
          icon="panel"
          label={docs ? 'Documentation list' : backgrounds ? 'Background list' : 'Component list'}
          closeLabel="Close list"
          side="left"
        >
          <NavTree groups={listed} />
        </Drawer>
      </div>
      {hidden ? (
        <div className="sticky top-16 z-10 hidden w-0 shrink-0 self-start md:block">
          <div className="absolute top-4 left-3">{toggle('Show sidebar', false)}</div>
        </div>
      ) : (
        <>
          <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-64 shrink-0 no-scrollbar overflow-y-auto overscroll-contain pr-3 pb-6 pl-4 [mask-image:linear-gradient(to_bottom,transparent,#000_0.5rem,#000_calc(100%-1.5rem),transparent)] md:block">
            <NavTree groups={groups} action={toggle('Hide sidebar', true)} />
          </aside>
          <div aria-hidden="true" className="hatch sticky top-16 hidden h-[calc(100dvh-4rem)] w-6 shrink-0 md:block" />
        </>
      )}
    </>
  )
}
