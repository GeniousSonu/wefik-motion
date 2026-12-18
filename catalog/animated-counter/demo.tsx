'use client'

import { AnimatedCounter, type AnimatedCounterProps } from '@/components/ui/animated-counter'

type Props = AnimatedCounterProps & { fontSize?: number; textColor?: string }

export default function AnimatedCounterDemo({ fontSize = 24, textColor, ...props }: Props) {
  // A new key replays the effect whenever a control changes.
  return <AnimatedCounter key={JSON.stringify({ ...props, fontSize, textColor })} {...props} style={{ fontSize, color: textColor }} className="font-[family-name:var(--font-space-grotesk)] font-light tracking-tight tabular-nums" />
}
