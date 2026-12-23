'use client'

import { FilterGrid, type FilterGridProps } from '@/components/ui/filter-grid'

const projects = [
  { id: 1, tags: ['Product', 'Design'], title: 'Navigation redesign', desc: 'Simplified the information architecture across all product surfaces.', by: 'Product designer' },
  { id: 2, tags: ['Engineering'], title: 'Zero-downtime migration', desc: 'Moved 40 M rows without a single second of service interruption.', by: 'Staff engineer' },
  { id: 3, tags: ['Growth', 'Product'], title: 'Referral programme', desc: 'Shipped in two weeks. 200 new signups on day one.', by: 'Growth marketer' },
  { id: 4, tags: ['Engineering', 'Infra'], title: 'Edge caching layer', desc: 'Cut p99 latency from 480 ms to 38 ms.', by: 'Platform engineer' },
  { id: 5, tags: ['Design'], title: 'Dark-mode colour system', desc: 'A single token set that works seamlessly in both themes.', by: 'Visual designer' },
  { id: 6, tags: ['Growth'], title: 'Pricing page A/B', desc: 'One copy change lifted trial starts by 22%.', by: 'Growth lead' },
  { id: 7, tags: ['Infra'], title: 'On-call runbooks', desc: 'Wrote the incident playbooks from scratch. The team sleeps now.', by: 'SRE' },
  { id: 8, tags: ['Design', 'Product'], title: 'Prototype sprint', desc: 'Six navigation concepts tested and converged in one week.', by: 'Product designer' },
  { id: 9, tags: ['Engineering', 'Growth'], title: 'Email automation', desc: 'Open rate up from 18% to 31% after a rewrite of the sequence.', by: 'Content lead' },
]

export default function FilterGridDemo({ gap = 16, minWidth = 240, ...props }: Partial<FilterGridProps>) {
  return (
    <div className="w-full max-w-3xl mx-auto p-6">
      <FilterGrid
        {...props}
        gap={gap}
        minWidth={minWidth}
        items={projects.map((p) => ({
          id: p.id,
          tags: p.tags,
          children: (
            <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 h-full flex flex-col gap-2">
              <div className="font-bold text-sm leading-tight">{p.title}</div>
              <div className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400 flex-1">{p.desc}</div>
              <div className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 mt-1">{p.by}</div>
            </div>
          ),
        }))}
      />
    </div>
  )
}
