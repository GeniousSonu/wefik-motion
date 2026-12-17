'use client'

import { useState } from 'react'
import { LevelSlider, type LevelSliderProps } from '@/components/ui/level-slider'
import { thumbTones, trackTones, type ThumbTone, type TrackTone } from '../swatches'

export default function LevelSliderDemo({ trackTone = 'auto', thumbTone = 'auto', ...props }: LevelSliderProps & { trackTone?: TrackTone; thumbTone?: ThumbTone }) {
  const [value, setValue] = useState(65)
  return (
    <div className="pr-16">
      <LevelSlider {...props} trackColor={trackTones[trackTone]} thumbColor={thumbTones[thumbTone]} aria-label="Level" value={value} onValueChange={setValue} />
    </div>
  )
}
