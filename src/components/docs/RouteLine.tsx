'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

/** A page that arrives sooner than this shows no line at all. In ms. */
const PATIENCE = 150

/** A thin line along the top while the next page takes its time. */
export function RouteLine() {
  const path = usePathname()
  const current = useRef(path)
  // The page being left. Once the address changes it is no longer this one, and the line goes by itself.
  const [leaving, setLeaving] = useState<string | null>(null)

  useEffect(() => {
    current.current = path
  }, [path])
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const start = (event: Event) => {
      const from = current.current
      clearTimeout(timer)
      if (new URL((event as CustomEvent<string>).detail, location.href).pathname === from) return
      timer = setTimeout(() => {
        if (current.current === from) setLeaving(from)
      }, PATIENCE)
    }
    window.addEventListener('wefik:leaving', start)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('wefik:leaving', start)
    }
  }, [])

  // The next time round has to start afresh, so the old page is forgotten once it is gone.
  if (leaving !== null && leaving !== path) setLeaving(null)
  if (leaving === null) return null
  return (
    <div role="progressbar" aria-label="Loading the page" className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5">
      <div className="route-line h-full bg-accent" />
    </div>
  )
}
