'use client'

import { ShimmerText, type ShimmerTextProps } from '@/components/ui/shimmer-text'

type Props = ShimmerTextProps & { fontSize?: number; textColor?: string }

export default function ShimmerTextDemo({ fontSize = 30, textColor, ...props }: Props) {
  // A new key replays the effect whenever a control changes.
  return (
    <ShimmerText key={JSON.stringify({ ...props, fontSize, textColor })} {...props} color={textColor || props.color} style={{ fontSize }} className="text-center font-[family-name:var(--font-instrument-serif)] leading-tight font-normal italic" />
  )
}
