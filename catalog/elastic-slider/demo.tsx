'use client'

import { useState } from 'react'
import { ElasticSlider, type ElasticSliderProps } from '@/components/ui/elastic-slider'
import { thumbTones, trackTones, type ThumbTone, type TrackTone } from '../swatches'

export default function ElasticSliderDemo({ trackTone = 'auto', thumbTone = 'auto', ...props }: ElasticSliderProps & { trackTone?: TrackTone; thumbTone?: ThumbTone }) {
  const [value, setValue] = useState(60)
  return (
    <div className="w-full max-w-sm space-y-3">
      <div className="flex justify-between text-sm font-medium">
        <span>Brightness</span>
        <span className="tabular-nums text-muted">{value}</span>
      </div>
      <ElasticSlider {...props} trackColor={trackTones[trackTone]} thumbColor={thumbTones[thumbTone]} aria-label="Brightness" value={value} onValueChange={setValue} />
    </div>
  )
}
