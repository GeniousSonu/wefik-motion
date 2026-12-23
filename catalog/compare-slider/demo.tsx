'use client'

import { CompareSlider, type CompareSliderProps } from '@/components/ui/compare-slider'

/** One photograph, as shot and after developing. The first is the same file with its colour and contrast taken down. */
export default function CompareSliderDemo({ beforeLabel, defaultValue, ...props }: Omit<CompareSliderProps, 'beforeLabel'> & { beforeLabel?: boolean }) {
  return (
    <div className="grid size-full place-items-center p-4">
      <CompareSlider
        key={defaultValue}
        {...props}
        defaultValue={defaultValue}
        before="/images/landscapes/golden-terraces.webp"
        after="/images/landscapes/golden-terraces.webp"
        alt="Terraced hills at sunset"
        beforeLabel={beforeLabel ? 'As shot' : undefined}
        afterLabel={beforeLabel ? 'Developed' : undefined}
        className={`w-full [&>img]:[filter:saturate(0.25)_contrast(0.75)_brightness(1.15)] ${props.orientation === 'vertical' ? 'aspect-square max-w-sm' : 'aspect-[3/2] max-w-2xl'}`}
      />
    </div>
  )
}
