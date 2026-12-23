'use client'
import { SlideTabs, type SlideTabsProps } from '@/components/ui/slide-tabs'

const tabs = [
  { id: 'visit', label: 'Visit', content: <div className="p-6 text-sm text-neutral-600 dark:text-neutral-400">Open Tuesday to Sunday, ten until five. The last entry is at half past four.</div> },
  { id: 'tours', label: 'Tours', content: <div className="p-6 text-sm text-neutral-600 dark:text-neutral-400">A free tour starts at the front desk at eleven and at two. It takes about forty minutes.</div> },
  { id: 'tickets', label: 'Tickets', content: <div className="p-6 text-sm text-neutral-600 dark:text-neutral-400">Nine pounds, or four for students. Under sixteens come in free.</div> },
  { id: 'cafe', label: 'Café', content: <div className="p-6 text-sm text-neutral-600 dark:text-neutral-400">Soup, sandwiches and a very good carrot cake. No ticket needed.</div> },
]

export default function SlideTabsDemo(props: Partial<SlideTabsProps>) {
  return (
    <div className="w-full max-w-lg mx-auto min-w-0 p-4 sm:p-8">
      <SlideTabs {...props} tabs={tabs} />
    </div>
  )
}
