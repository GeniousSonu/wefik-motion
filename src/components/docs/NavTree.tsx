'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { NavGroup } from '@/catalog/navigation'
import { Icon } from './icons'

export function NavTree({ groups }: { groups: NavGroup[] }) {
  const path = usePathname()

  return (
    <nav aria-label="Documentation" className="space-y-4">
      {groups.map((group) => (
        <details key={group.id} open className="group">
          <summary className="flex cursor-pointer list-none items-center gap-2.5 rounded-md px-3 py-1.5 text-sm font-medium hover:bg-raised">
            <Icon name={group.id} />
            <span className="flex-1">{group.label}</span>
            <Icon name="chevron" className="size-3.5 text-muted transition-transform group-open:rotate-180" />
          </summary>
          {/* The guide line ties the pages to their group. */}
          <ul className="mt-1 ml-5 space-y-0.5 border-l border-border pl-2">
            {group.items.map((item, index) => (
              <li key={item.href}>
                {item.group && item.group !== group.items[index - 1]?.group && <p className="px-3 pt-2 pb-1 text-[11px] font-medium tracking-wide text-muted uppercase">{item.group}</p>}
                <Link
                  href={item.href}
                  aria-current={path === item.href ? 'page' : undefined}
                  className="block rounded-md px-3 py-1.5 text-sm text-muted transition-colors hover:text-fg aria-[current=page]:bg-raised aria-[current=page]:font-medium aria-[current=page]:text-fg"
                >
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </nav>
  )
}
