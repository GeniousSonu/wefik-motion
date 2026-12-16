'use client'

import { GlassSegmented, type GlassSegmentedProps } from '@/components/ui/glass-segmented'

const options = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
]

export default function GlassSegmentedDemo(props: Partial<GlassSegmentedProps>) {
  return (
    <div className="grid w-full max-w-sm place-items-center rounded-3xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-orange-400 p-8 text-white">
      <GlassSegmented {...props} label="Range" options={options} />
    </div>
  )
}
