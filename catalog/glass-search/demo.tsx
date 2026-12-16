'use client'

import { GlassSearch, type GlassSearchProps } from '@/components/ui/glass-search'

export default function GlassSearchDemo(props: GlassSearchProps) {
  return (
    <div className="grid h-72 w-full max-w-md place-items-center rounded-3xl bg-gradient-to-br from-emerald-300 via-teal-500 to-indigo-700 p-8 text-white">
      <GlassSearch {...props} />
    </div>
  )
}
