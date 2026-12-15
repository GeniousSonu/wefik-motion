'use client'

import { GlassDock, type GlassDockProps } from '@/components/ui/glass-dock'

const items = [
  { label: 'Home', icon: '⌂' },
  { label: 'Search', icon: '⌕' },
  { label: 'Gallery', icon: '▦' },
  { label: 'Music', icon: '♪' },
  { label: 'Settings', icon: '⚙' },
]

export default function GlassDockDemo(props: Omit<GlassDockProps, 'items'>) {
  return <GlassDock {...props} items={items} />
}
