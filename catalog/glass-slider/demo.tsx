'use client'

import { useState } from 'react'
import { GlassSlider, type GlassSliderProps } from '@/components/ui/glass-slider'

export default function GlassSliderDemo(props: GlassSliderProps) {
  const [value, setValue] = useState(60)
  return (
    <div className="w-full max-w-sm rounded-3xl bg-gradient-to-br from-amber-400 via-rose-500 to-indigo-600 p-8">
      <div className="mb-2 flex justify-between text-sm font-medium text-white">
        <span>Volume</span>
        <span>{value}</span>
      </div>
      <GlassSlider {...props} aria-label="Volume" value={value} onChange={(event) => setValue(Number(event.target.value))} />
    </div>
  )
}
