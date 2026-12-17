'use client'

import { StepSlider, type StepSliderProps } from '@/components/ui/step-slider'
import { thumbTones, trackTones, type ThumbTone, type TrackTone } from '../swatches'

type Props = Omit<StepSliderProps, 'steps' | 'fillColor'> & { names?: string; tint?: keyof typeof tints; trackTone?: TrackTone; thumbTone?: ThumbTone }

const tints = { none: undefined, lime: '#a3e635', sky: '#38bdf8', rose: '#fb7185', amber: '#fbbf24', violet: '#a78bfa' }

/** Glass needs something behind it to catch, so the slider sits on a panel that follows the theme. */
export default function StepSliderDemo({ names: list = 'Low, Medium, High', tint = 'none', trackTone = 'auto', thumbTone = 'auto', ...props }: Props) {
  const names = list.split(',').map((step) => step.trim()).filter(Boolean)
  return (
    <div className="flex w-full max-w-xl justify-center rounded-3xl bg-zinc-100 px-8 py-10 dark:bg-zinc-950">
      <StepSlider key={names.join('|')} aria-label="Quality" {...props} steps={names} fillColor={tints[tint]} trackColor={trackTones[trackTone]} thumbColor={thumbTones[thumbTone]} />
    </div>
  )
}
