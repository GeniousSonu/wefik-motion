'use client'

import { useState } from 'react'
import { WaveformSlider, type WaveformSliderProps } from '@/components/ui/waveform-slider'
import { thumbTones, trackTones, type ThumbTone, type TrackTone } from '../swatches'

const clock = (value: number) => `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')}`

export default function WaveformSliderDemo({ trackTone = 'auto', thumbTone = 'auto', ...props }: WaveformSliderProps & { trackTone?: TrackTone; thumbTone?: ThumbTone }) {
  // The track is 3 minutes long, so the slider counts in seconds.
  const [seconds, setSeconds] = useState(72)
  return (
    <div className="w-full max-w-md space-y-2">
      <WaveformSlider {...props} trackColor={trackTones[trackTone]} thumbColor={thumbTones[thumbTone]} aria-label="Seek" min={0} max={180} step={1} value={seconds} onValueChange={setSeconds} />
      <div className="flex justify-between font-mono text-xs tabular-nums text-muted">
        <span>{clock(seconds)}</span>
        <span>{clock(180)}</span>
      </div>
    </div>
  )
}
