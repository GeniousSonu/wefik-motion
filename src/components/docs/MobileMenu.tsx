'use client'

import type { GithubRepo } from '@/lib/github'
import { Drawer } from './Drawer'
import { GithubLink } from './GithubLink'
import { NavLinks } from './NavLinks'

export function MobileMenu({ github }: { github?: GithubRepo | null }) {
  return (
    <div className="md:hidden">
      <Drawer trigger="Open menu" icon="menu" label="Menu" closeLabel="Close menu" side="right">
        <div className="flex flex-col gap-1 text-base">
          <NavLinks menu />
        </div>
        {github && (
          <div className="flex border-t border-border pt-4">
            <GithubLink repo={github} />
          </div>
        )}
      </Drawer>
    </div>
  )
}
