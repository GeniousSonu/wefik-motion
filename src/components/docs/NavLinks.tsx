'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useRef, useState } from 'react'
import { Icon } from './icons'

type NavItem = { href: string; label: string; icon: React.ComponentProps<typeof Icon>['name']; active: (path: string) => boolean; soon?: boolean }

const under = (href: string) => (path: string) => path === href || path.startsWith(`${href}/`)

const groups: { label: string; items: NavItem[] }[] = [
  {
    label: 'Library',
    items: [
      { href: '/components', label: 'Components', icon: 'components', active: under('/components') },
      { href: '/backgrounds', label: 'Backgrounds', icon: 'backgrounds', active: under('/backgrounds') },
      { href: '/blocks', label: 'Blocks', icon: 'blocks', active: under('/blocks'), soon: true },
      { href: '/templates', label: 'Templates', icon: 'templates', active: under('/templates'), soon: true },
      { href: '/landing-pages', label: 'Landing Page', icon: 'landing', active: under('/landing-pages'), soon: true },
    ],
  },
  {
    label: 'Explore',
    items: [
      { href: '/docs/getting-started', label: 'Get started', icon: 'rocket', active: under('/docs/getting-started') },
      { href: '/docs/changelog', label: 'Changelog', icon: 'history', active: under('/docs/changelog') },
      { href: '/docs/installation', label: 'Docs', icon: 'book', active: (path) => path.startsWith('/docs/') && path !== '/docs/getting-started' && path !== '/docs/changelog' },
    ],
  },
]

const itemClass = 'flex items-center gap-3 rounded-lg px-3 py-3 font-medium text-muted transition-colors hover:bg-raised hover:text-fg aria-[current=page]:bg-raised aria-[current=page]:text-fg'

function ItemLink({ item, path, onClick }: { item: NavItem; path: string; onClick?: () => void }) {
  return (
    <Link href={item.href} aria-current={item.active(path) ? 'page' : undefined} onClick={onClick} className={itemClass}>
      <Icon name={item.icon} />
      <span className="grow whitespace-nowrap">{item.label}</span>
      {item.soon && <span className="rounded-full border border-border px-2 py-0.5 text-[0.65rem] uppercase tracking-wide">Soon</span>}
    </Link>
  )
}

function Dropdown({ label, items, path, open, setOpen }: { label: string; items: NavItem[]; path: string; open: boolean; setOpen: (open: boolean) => void }) {
  const button = useRef<HTMLButtonElement>(null)
  const hovering = useRef(false)
  const current = items.some((item) => item.active(path))
  return (
    <div
      className="relative"
      // Only a mouse hovers. A finger "enters" just before it taps, which would open and at once close the panel.
      onPointerEnter={(event) => {
        if (event.pointerType !== 'mouse') return
        hovering.current = true
        setOpen(true)
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== 'mouse') return
        hovering.current = false
        setOpen(false)
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget) && !hovering.current) setOpen(false)
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return
        setOpen(false)
        button.current?.focus()
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        data-current={current || undefined}
        // Safari does not focus a clicked button, and without focus there is no blur to close the panel.
        onClick={(event) => {
          event.currentTarget.focus()
          // A mouse click comes after hovering has already opened it, so it must not close it again. Keys (detail 0) and taps toggle.
          setOpen(hovering.current && event.detail > 0 ? true : !open)
        }}
        className="flex items-center gap-1 rounded-lg py-2 font-medium text-muted transition-colors hover:text-fg aria-expanded:text-fg data-current:text-fg"
      >
        {label}
        <Icon name="chevron" className={`size-4 transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        // The padding bridges the gap under the button, so the pointer can cross it without the panel closing.
        <div className="absolute top-full left-0 z-50 pt-2">
          <ul className="w-72 space-y-1 rounded-xl border border-border bg-surface p-2 shadow-lg">
            {items.map((item) => (
              <li key={item.href}>
                <ItemLink item={item} path={path} onClick={() => setOpen(false)} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

/** The header's two dropdowns, or with `menu` the same links listed under headings for the phone drawer. */
export function NavLinks({ menu = false }: { menu?: boolean }) {
  const path = usePathname() ?? ''
  // One panel at a time. Remembering the page it was opened on closes it by itself when the page changes.
  const [opened, setOpened] = useState<{ label: string; path: string } | null>(null)
  if (menu)
    return groups.map((group) => (
      <div key={group.label} role="group" aria-label={group.label} className="flex flex-col gap-0.5 pb-3">
        <p aria-hidden="true" className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-muted">
          {group.label}
        </p>
        {group.items.map((item) => (
          <ItemLink key={item.href} item={item} path={path} />
        ))}
      </div>
    ))
  return (
    <div className="hidden items-center gap-6 md:flex">
      {groups.map((group) => (
        <Dropdown
          key={group.label}
          label={group.label}
          items={group.items}
          path={path}
          open={opened?.label === group.label && opened.path === path}
          setOpen={(open) => setOpened((now) => (open ? { label: group.label, path } : now?.label === group.label ? null : now))}
        />
      ))}
    </div>
  )
}
