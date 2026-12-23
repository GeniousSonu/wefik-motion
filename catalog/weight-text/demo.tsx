'use client'

import { Hint } from '../hint'
import { WeightText, type WeightTextProps } from '@/components/ui/weight-text'

type Props = Partial<Pick<WeightTextProps, 'minWeight' | 'maxWeight' | 'radius'>> & { fontSize?: number }

export default function WeightTextDemo({ minWeight = 100, maxWeight = 900, radius = 80, fontSize = 48 }: Props) {
  return (
    <div className="text-center space-y-2">
      <WeightText minWeight={minWeight} maxWeight={maxWeight} radius={radius} style={{ fontSize }} className="tracking-tight block leading-none">
        Move slowly
      </WeightText>
      <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-3"><Hint mouse="Hover over the text above" touch="Slide a finger over the letters" /></p>
    </div>
  )
}
