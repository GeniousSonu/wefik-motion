'use client'

import { usePathname } from 'next/navigation'
import type { NavGroup } from '@/catalog/navigation'
import { Drawer } from './Drawer'
import { NavTree } from './NavTree'

/** A column on wide screens; on a phone, a panel behind an icon at the top of the page. */
export function Sidebar({ groups }: { groups: NavGroup[] }) {
  const docs = usePathname()?.startsWith('/docs') ?? false
  // Component pages list components only; guide pages need the guides as well.
  const listed = docs ? groups : groups.filter((group) => group.id !== 'start')

  return (
    <>
      <div className="px-4 pt-4 md:hidden">
        <Drawer
          trigger={docs ? 'Browse docs' : 'Browse components'}
          icon="panel"
          label={docs ? 'Documentation list' : 'Component list'}
          closeLabel="Close list"
          side="left"
        >
          <NavTree groups={listed} />
        </Drawer>
      </div>
      <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-64 shrink-0 no-scrollbar overflow-y-auto overscroll-contain pr-3 pb-6 pl-4 [mask-image:linear-gradient(to_bottom,transparent,#000_0.5rem,#000_calc(100%-1.5rem),transparent)] md:block">
        <NavTree groups={groups} />
      </aside>
      <div aria-hidden="true" className="hatch sticky top-16 hidden h-[calc(100dvh-4rem)] w-6 shrink-0 md:block" />
    </>
  )
}
