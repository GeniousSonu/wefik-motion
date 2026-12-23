'use client'

import { TextTicker, type TextTickerProps } from '@/components/ui/text-ticker'

type Props = Partial<Pick<TextTickerProps, 'speed' | 'separator' | 'direction'>> & { fontSize?: number }

export default function TextTickerDemo({ speed = 60, separator = '·', direction = 'left', fontSize = 44 }: Props) {
  return (
    <div className="w-full space-y-4 text-neutral-950 dark:text-white">
      <TextTicker items={['Bread from seven', 'Coffee all day', 'Closed on Mondays', 'Soup when it rains']} speed={speed} separator={separator} direction={direction} style={{ fontSize }} className="font-medium tracking-tight" />
      <TextTicker items={['Rye', 'Sourdough', 'Cardamom buns', 'Seeded crackers', 'Plum tart', 'Oat loaf']} speed={speed * 0.7} separator={separator} direction={direction === 'left' ? 'right' : 'left'} style={{ fontSize: fontSize * 0.45 }} className="text-neutral-600 dark:text-neutral-400" />
    </div>
  )
}
