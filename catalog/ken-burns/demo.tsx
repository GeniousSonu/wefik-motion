'use client'

import { KenBurns, type KenBurnsProps } from '@/components/ui/ken-burns'

type DemoProps = Pick<KenBurnsProps, 'interval' | 'fadeDuration' | 'dots' | 'pauseButton'>

const slides: KenBurnsProps['slides'] = [
  { src: '/images/mountains/alpine-dusk.webp', alt: 'Alpine dusk' },
  { src: '/images/mountains/snow-summit.webp', alt: 'Snow summit' },
  { src: '/images/landscapes/heather-mist.webp', alt: 'Heather and mist' },
  { src: '/images/mountains/rocky-spires.webp', alt: 'Rocky spires' },
]

export default function KenBurnsDemo({ interval = 5000, fadeDuration = 1000, dots = true, pauseButton = true }: DemoProps) {
  return (
    <div className="flex h-full w-full items-center justify-center p-4">
      <KenBurns
        slides={slides}
        interval={interval}
        fadeDuration={fadeDuration}
        dots={dots}
        pauseButton={pauseButton}
        className="aspect-video w-full max-w-2xl overflow-hidden rounded-2xl"
      />
    </div>
  )
}
