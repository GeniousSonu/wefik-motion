'use client'

import { MobileTabBar, type MobileTabBarProps } from '@/components/ui/mobile-tab-bar'

const HomeIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 9l8-7 8 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 13 12 13 22" />
  </svg>
)
const SearchIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
    <circle cx="10" cy="10" r="7" /><path d="M19 19l-4-4" />
  </svg>
)
const BellIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 8A7 7 0 1 0 4 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </svg>
)
const UserIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="11" cy="7" r="4" />
  </svg>
)

const items = [
  { id: 'home', label: 'Home', icon: <HomeIcon /> },
  { id: 'search', label: 'Search', icon: <SearchIcon /> },
  { id: 'alerts', label: 'Alerts', icon: <BellIcon /> },
  { id: 'profile', label: 'Profile', icon: <UserIcon /> },
]

export default function MobileTabBarDemo(props: Partial<MobileTabBarProps>) {
  return (
    <div className="w-full flex items-end justify-center p-8 pb-4" style={{ minHeight: 160 }}>
      <MobileTabBar {...props} items={items} style={{ maxWidth: 380, width: '100%' }} />
    </div>
  )
}
