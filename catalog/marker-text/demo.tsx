'use client'

import { MarkerText, type MarkerTextProps } from '@/components/ui/marker-text'

type Props = Partial<Pick<MarkerTextProps, 'effect' | 'color' | 'duration'>> & { fontSize?: number }

export default function MarkerTextDemo({ effect = 'highlight', color = '#facc15', duration = 0.6, fontSize = 40 }: Props) {
  return (
    <p key={`${effect}${duration}`} style={{ fontSize: `min(${fontSize}px, 8cqi)` }} className="max-w-xl leading-[1.35] font-medium tracking-tight text-neutral-950 dark:text-white">
      Read the contract twice, and{' '}
      <MarkerText effect={effect} color={color} duration={duration}>
        sign nothing
      </MarkerText>{' '}
      before lunch.
    </p>
  )
}
