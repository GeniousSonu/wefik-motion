'use client'

import { useState } from 'react'
import { DualRange, type DualRangeProps } from '@/components/ui/dual-range'
import { thumbTones, trackTones, type ThumbTone, type TrackTone } from '../swatches'

const palettes = {
  violet: { accent: '#182552', accentTo: '#d962ff' },
  steel: { accent: '#3f3f46', accentTo: '#a1a1aa' },
  aurora: { accent: '#0ea5e9', accentTo: '#34d399' },
  ember: { accent: '#dc2626', accentTo: '#f59e0b' },
  ocean: { accent: '#1d4ed8', accentTo: '#22d3ee' },
  mint: { accent: '#059669', accentTo: '#a3e635' },
}

export default function DualRangeDemo({ palette = 'violet', trackTone = 'auto', thumbTone = 'auto', ...props }: DualRangeProps & { palette?: keyof typeof palettes; trackTone?: TrackTone; thumbTone?: ThumbTone }) {
  const [price, setPrice] = useState<[number, number]>([25, 70])
  return (
    <div className="w-full max-w-md space-y-3">
      <div className="flex justify-between text-sm font-medium">
        <span>Range</span>
        <span className="tabular-nums text-muted">
          {price[0]} to {price[1]}
        </span>
      </div>
      <DualRange {...props} {...palettes[palette]} trackColor={trackTones[trackTone]} thumbColor={thumbTones[thumbTone]} label="Range" value={price} onValueChange={setPrice} />
    </div>
  )
}
