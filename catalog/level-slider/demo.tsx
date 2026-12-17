'use client'

import { useState } from 'react'
import { LevelSlider, type LevelSliderProps } from '@/components/ui/level-slider'

export default function LevelSliderDemo(props: LevelSliderProps) {
  const [value, setValue] = useState(65)
  return (
    <div className="pr-16">
      <LevelSlider {...props} aria-label="Level" value={value} onValueChange={setValue} />
    </div>
  )
}
