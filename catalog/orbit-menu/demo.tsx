'use client'

import { OrbitMenu, type OrbitMenuProps } from '@/components/ui/orbit-menu'

const items = [
  { label: 'Home', href: '#home', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 11 12 4l8 7M6 10v9h12v-9" /></svg> },
  { label: 'Search', href: '#search', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14zM16 16l4 4" /></svg> },
  { label: 'Gallery', href: '#gallery', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 5h16v14H4zM4 16l5-5 5 5 3-3 3 3" /></svg> },
  { label: 'Music', href: '#music', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18V6l11-2v12M9 18a3 2.5 0 1 1-6 0 3 2.5 0 0 1 6 0zM20 16a3 2.5 0 1 1-6 0 3 2.5 0 0 1 6 0z" /></svg> },
  { label: 'Profile', href: '#profile', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5 20c1-4 4-5 7-5s6 1 7 5" /></svg> },
]

export default function OrbitMenuDemo(props: Omit<OrbitMenuProps, 'items'>) {
  return (
    <div className="grid h-80 w-full place-items-center">
      <OrbitMenu {...props} items={items} />
    </div>
  )
}
