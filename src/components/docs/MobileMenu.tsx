'use client'

import { Drawer } from './Drawer'
import { NavLinks } from './NavLinks'

export function MobileMenu() {
  return (
    <div className="md:hidden">
      <Drawer trigger="Open menu" icon="menu" label="Menu" closeLabel="Close menu" side="right">
        <div className="flex flex-col gap-1 text-base">
          <NavLinks menu />
        </div>
      </Drawer>
    </div>
  )
}
