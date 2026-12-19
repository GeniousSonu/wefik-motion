'use client'

import { useState } from 'react'
import { GlassDock, type GlassDockProps } from '@/components/ui/glass-dock'

const icon = (path: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={path} />
  </svg>
)

const apps = [
  { label: 'Home', color: 'linear-gradient(160deg,#60a5fa,#2563eb)', path: 'M4 11 12 4l8 7M6 10v9h12v-9M10 19v-5h4v5' },
  { label: 'Messages', color: 'linear-gradient(160deg,#4ade80,#16a34a)', path: 'M4 6h16v10H10l-4 4v-4H4z', badge: 3 },
  { label: 'Gallery', color: 'linear-gradient(160deg,#fb923c,#db2777)', path: 'M4 5h16v14H4zM4 16l5-5 5 5 3-3 3 3M15.5 9h.01' },
  { label: 'Music', color: 'linear-gradient(160deg,#fb7185,#e11d48)', path: 'M9 18V6l11-2v12M9 18a3 2.5 0 1 1-6 0 3 2.5 0 0 1 6 0zM20 16a3 2.5 0 1 1-6 0 3 2.5 0 0 1 6 0z' },
  { label: 'Calendar', color: 'linear-gradient(160deg,#c084fc,#7c3aed)', path: 'M5 6h14v14H5zM5 10h14M9 4v4M15 4v4' },
  { label: 'Settings', color: 'linear-gradient(160deg,#94a3b8,#475569)', path: 'M4 8h9M17 8h3M4 16h3M11 16h9M15 5.5v5M9 13.5v5' },
]

export default function GlassDockDemo(props: Omit<GlassDockProps, 'items'>) {
  const [open, setOpen] = useState('Home')
  return (
    // Glass only shows with something behind it, so the preview brings a wallpaper.
    <div className="grid h-full min-h-48 w-full place-items-center self-stretch justify-self-stretch overflow-hidden rounded-xl bg-[radial-gradient(circle_at_20%_80%,#f472b6,transparent_50%),radial-gradient(circle_at_80%_20%,#38bdf8,transparent_55%),linear-gradient(140deg,#312e81,#0f172a)]">
      <GlassDock {...props} items={apps.map(({ path, ...app }) => ({ ...app, icon: icon(path), active: app.label === open, onSelect: () => setOpen(app.label) }))} />
    </div>
  )
}
