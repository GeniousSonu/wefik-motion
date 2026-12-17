'use client'

import { useState } from 'react'
import { ElasticSlider, type ElasticSliderProps } from '@/components/ui/elastic-slider'

export default function ElasticSliderDemo(props: ElasticSliderProps) {
  const [value, setValue] = useState(60)
  return (
    <div className="w-full max-w-sm space-y-3">
      <div className="flex justify-between text-sm font-medium">
        <span>Brightness</span>
        <span className="tabular-nums text-muted">{value}</span>
      </div>
      <ElasticSlider {...props} aria-label="Brightness" value={value} onValueChange={setValue} />
    </div>
  )
}
