'use client'

import { useState } from 'react'
import { DialSlider, type DialSliderProps } from '@/components/ui/dial-slider'

export default function DialSliderDemo(props: DialSliderProps) {
  const [value, setValue] = useState(35)
  return (
    <div className="flex flex-col items-center gap-3">
      <DialSlider {...props} aria-label="Gain" value={value} onValueChange={setValue} />
      <span className="text-sm font-medium text-muted">Gain</span>
    </div>
  )
}
