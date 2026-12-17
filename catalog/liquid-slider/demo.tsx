'use client'

import { useState } from 'react'
import { LiquidSlider, type LiquidSliderProps } from '@/components/ui/liquid-slider'
import { thumbTones, trackTones, type ThumbTone, type TrackTone } from '../swatches'

export default function LiquidSliderDemo({ trackTone = 'auto', thumbTone = 'auto', ...props }: LiquidSliderProps & { trackTone?: TrackTone; thumbTone?: ThumbTone }) {
  const [value, setValue] = useState(40)
  return (
    <div className="w-full max-w-sm space-y-3">
      <div className="flex justify-between text-sm font-medium">
        <span>Volume</span>
        <span className="tabular-nums text-muted">{value}</span>
      </div>
      <LiquidSlider {...props} trackColor={trackTones[trackTone]} thumbColor={thumbTones[thumbTone]} aria-label="Volume" value={value} onValueChange={setValue} />
    </div>
  )
}
