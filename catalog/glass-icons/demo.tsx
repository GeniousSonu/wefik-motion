'use client'

import { GlassIcons, type GlassIconsProps } from '@/components/ui/glass-icons'

const items = [
  {
    label: 'Home',
    icon: (
      <svg viewBox="0 0 32 32" fill="currentColor">
        <path d="m3 14 12-11a1.5 1.5 0 0 1 2 0l12 11v14a1 1 0 0 1-1 1h-8v-9h-8v9H4a1 1 0 0 1-1-1z" />
      </svg>
    ),
  },
  {
    label: 'Camera',
    icon: (
      <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 10h5l2-3h10l2 3h5v16H4z" />
        <circle cx="16" cy="17" r="5" />
      </svg>
    ),
  },
]

export default function GlassIconsDemo(props: Omit<GlassIconsProps, 'items'>) {
  return (
    <GlassIcons
      {...props}
      items={items}
      className="h-72 w-full max-w-md overflow-hidden rounded-3xl bg-gradient-to-br from-amber-400 via-rose-500 to-indigo-600"
    />
  )
}
