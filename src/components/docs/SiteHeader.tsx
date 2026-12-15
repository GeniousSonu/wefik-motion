'use client'

import { usePathname } from 'next/navigation'

/** The preview pages show a component on its own, without the site around it. */
export function SiteHeader({ children }: { children: React.ReactNode }) {
  return usePathname()?.startsWith('/preview/') ? null : children
}
