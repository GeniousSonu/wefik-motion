'use client'

import { StepSlider, type StepSliderProps } from '@/components/ui/step-slider'

type Props = Omit<StepSliderProps, 'steps'> & { names?: string }

/** Always on a dark panel, since glass needs something behind it to catch. */
export default function StepSliderDemo({ names: list = 'Low, Medium, High', ...props }: Props) {
  const names = list.split(',').map((step) => step.trim()).filter(Boolean)
  return (
    <div className="dark w-full max-w-sm rounded-3xl bg-zinc-950 px-8 py-10">
      <StepSlider key={names.join('|')} aria-label="Quality" {...props} steps={names} />
    </div>
  )
}
