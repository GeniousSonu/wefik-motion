'use client'

import { ImageAccordion, type ImageAccordionProps } from '@/components/ui/image-accordion'

type DemoProps = Pick<ImageAccordionProps, 'orientation' | 'size' | 'expandedFlex' | 'radius'>

const items: ImageAccordionProps['items'] = [
  { src: '/images/landscapes/rolling-meadows.webp', alt: 'Rolling meadows', title: 'Rolling Meadows', subtitle: 'Peak season' },
  { src: '/images/landscapes/heather-mist.webp', alt: 'Heather and mist', title: 'Heather Mist', subtitle: 'Early morning' },
  { src: '/images/landscapes/storm-valley.webp', alt: 'Storm valley', title: 'Storm Valley', subtitle: 'August storm' },
  { src: '/images/landscapes/golden-terraces.webp', alt: 'Golden terraces', title: 'Golden Terraces', subtitle: 'Harvest season' },
  { src: '/images/landscapes/green-ridges.webp', alt: 'Green ridges', title: 'Green Ridges', subtitle: 'Spring fog' },
]

export default function ImageAccordionDemo({ orientation = 'horizontal', size = 380, expandedFlex = 4, radius = 12 }: DemoProps) {
  return (
    <div className="flex h-full w-full items-center justify-center p-4">
      <ImageAccordion
        items={items}
        orientation={orientation}
        size={size}
        expandedFlex={expandedFlex}
        radius={radius}
        className="w-full"
      />
    </div>
  )
}
