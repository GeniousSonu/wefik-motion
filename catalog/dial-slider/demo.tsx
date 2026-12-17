'use client'

import { useState } from 'react'
import { DialSlider, type DialSliderProps } from '@/components/ui/dial-slider'
import { thumbTones, trackTones, type ThumbTone, type TrackTone } from '../swatches'

export default function DialSliderDemo({ trackTone = 'auto', thumbTone = 'auto', ...props }: DialSliderProps & { trackTone?: TrackTone; thumbTone?: ThumbTone }) {
  const [value, setValue] = useState(35)
  return (
    <div className="flex flex-col items-center gap-3">
      <DialSlider {...props} trackColor={trackTones[trackTone]} thumbColor={thumbTones[thumbTone]} aria-label="Gain" value={value} onValueChange={setValue} />
      <span className="text-sm font-medium text-muted">Gain</span>
    </div>
  )
}
