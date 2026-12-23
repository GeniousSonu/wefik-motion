'use client'

import { useEffect, useState } from 'react'
import type { HeadingLink } from '@/lib/docs'

/** The headings of the page, with the one being read picked out. */
export function OnThisPage({ headings }: { headings: HeadingLink[] }) {
  const [current, setCurrent] = useState('')
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    // A band under the header: whichever heading last came through it from below is the one being read.
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => entry.isIntersecting && setCurrent(entry.target.id)), { rootMargin: '-80px 0px -70% 0px' })
    headings.forEach(({ id }) => {
      const heading = document.getElementById(id)
      if (heading) observer.observe(heading)
    })
    return () => observer.disconnect()
  }, [headings])

  return (
    <ul className="border-l border-border text-sm">
      {headings.map(({ id, text, depth }) => (
        <li key={id}>
          <a href={`#${id}`} aria-current={id === current ? 'location' : undefined} className={`-ml-px flex min-h-8 items-center border-l border-transparent py-1 break-words text-muted transition-colors hover:text-fg aria-[current=location]:border-fg aria-[current=location]:text-fg ${depth > 2 ? 'pl-7' : 'pl-4'}`}>
            <span className="min-w-0">{text}</span>
          </a>
        </li>
      ))}
    </ul>
  )
}
