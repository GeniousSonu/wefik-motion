'use client'

import { useState } from 'react'
import { RouteProgress, type RouteProgressProps } from '@/components/ui/route-progress'

const pages = [
  { href: '/menu', label: 'Menu' },
  { href: '/about', label: 'About' },
  { href: '/visit', label: 'Visit' },
  { href: '/contact', label: 'Contact' },
]

export default function RouteProgressDemo(props: RouteProgressProps) {
  const [loading, setLoading] = useState(false)
  const [activePage, setActivePage] = useState('/menu')

  function navigate(href: string) {
    if (loading || href === activePage) return
    setLoading(true)
    setTimeout(() => { setLoading(false); setActivePage(href) }, 2000)
  }

  return (
    <div className="mx-auto w-full max-w-sm overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-lg dark:border-neutral-800 dark:bg-neutral-900">
      {/* page bar at top */}
      <div className="relative h-1 bg-neutral-100 dark:bg-neutral-800">
        <RouteProgress
          {...props}
          loading={props.loading ?? loading}
          className="absolute inset-0 h-1"
        />
      </div>

      {/* mock browser chrome */}
      <div className="flex items-center gap-2 border-b border-neutral-100 px-4 py-2 dark:border-neutral-800">
        <div className="flex gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full bg-neutral-200 dark:bg-neutral-700" />
          <div className="h-2.5 w-2.5 rounded-full bg-neutral-200 dark:bg-neutral-700" />
          <div className="h-2.5 w-2.5 rounded-full bg-neutral-200 dark:bg-neutral-700" />
        </div>
        <div className="flex-1 rounded bg-neutral-100 px-3 py-1 text-xs text-neutral-600 dark:text-neutral-400 dark:bg-neutral-800">
          example.com{activePage}
        </div>
      </div>

      {/* nav */}
      <nav className="flex border-b border-neutral-100 dark:border-neutral-800">
        {pages.map(({ href, label }) => (
          <button
            key={href}
            type="button"
            onClick={() => navigate(href)}
            className={`flex-1 py-2.5 text-xs font-medium transition-colors ${activePage === href ? 'border-b-2 border-neutral-900 text-neutral-900 dark:border-neutral-100 dark:text-neutral-100' : 'text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100'}`}
          >
            {label}
          </button>
        ))}
      </nav>

      {/* mock page content */}
      <div className="px-5 py-6">
        <div className={`space-y-3 transition-opacity ${loading ? 'opacity-30' : 'opacity-100'}`}>
          <div className="h-5 w-2/3 rounded bg-neutral-100 dark:bg-neutral-800" />
          <div className="h-3 w-full rounded bg-neutral-100 dark:bg-neutral-800" />
          <div className="h-3 w-5/6 rounded bg-neutral-100 dark:bg-neutral-800" />
          <div className="h-3 w-4/6 rounded bg-neutral-100 dark:bg-neutral-800" />
        </div>
      </div>
    </div>
  )
}
