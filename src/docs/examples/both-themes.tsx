'use client'

import { StatCard } from '@/components/ui/stat-card'

const card = <StatCard label="Sample orders" value={1482} delta="+12%" data={[82, 94, 88, 103, 97, 115, 128, 148]} sparkColor="#65a30d" />

export default function BothThemes() {
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
      <div className="light grid place-items-center rounded-2xl bg-white p-6 text-neutral-900">{card}</div>
      <div className="dark grid place-items-center rounded-2xl bg-neutral-950 p-6 text-neutral-50">{card}</div>
    </div>
  )
}
