'use client'

import { useState } from 'react'
import { GlassCard } from '@/components/ui/glass-card'
import { GlassSlider, type GlassSliderProps } from '@/components/ui/glass-slider'
import { GlassScene } from '../glass-scene'

export default function GlassSliderDemo(props: GlassSliderProps) {
  const [value, setValue] = useState(60)
  return (
    <GlassScene tone="cyan">
      <GlassCard theme={props.theme} refract={false} className="w-[min(100%,22rem)]">
        <div className="mb-2 flex justify-between text-sm font-medium">
          <span>Volume</span>
          <span className="tabular-nums">{value}</span>
        </div>
        <GlassSlider {...props} aria-label="Volume" value={value} onChange={(event) => setValue(Number(event.target.value))} />
      </GlassCard>
    </GlassScene>
  )
}
