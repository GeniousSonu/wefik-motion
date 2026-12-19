'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

/** The preview pages show a component on its own, without the site around it. On the homepage the header floats as a pill once scrolled. */
export function SiteHeader({ children }: { children: React.ReactNode }) {
  const path = usePathname()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    if (path !== '/') return
    const read = () => setScrolled(window.scrollY > 24)
    read()
    window.addEventListener('scroll', read, { passive: true })
    return () => window.removeEventListener('scroll', read)
  }, [path])

  if (path?.startsWith('/preview/')) return null
  if (path !== '/') return children
  return (
    <div className="home-header" data-scrolled={scrolled || undefined}>
      {children}
    </div>
  )
}
