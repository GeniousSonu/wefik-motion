'use client'

import { GradientText, type GradientTextProps } from '@/components/ui/gradient-text'

type Props = Omit<GradientTextProps, 'text'> & { text?: string; fontSize?: number }

export default function GradientTextDemo({ text = 'Late summer light', stops = '#f97316, #e11d48, #fbbf24, #f97316', speed = 4, angle = 90, fontSize = 56 }: Props) {
  return (
    <div className="flex items-center justify-center p-6 text-center">
      <GradientText
        key={text + stops + speed + angle}
        as="h2"
        text={text}
        stops={stops}
        speed={speed}
        angle={angle}
        style={{ fontSize }}
        className="font-bold leading-tight tracking-tight"
      />
    </div>
  )
}
