'use client'

import { WaveText, type WaveTextProps } from '@/components/ui/wave-text'

type Props = WaveTextProps & { fontSize?: number; textColor?: string }

export default function WaveTextDemo({ fontSize = 32, textColor, ...props }: Props) {
  // A new key replays the effect whenever a control changes.
  return (
    <WaveText key={JSON.stringify({ ...props, fontSize, textColor })} {...props} style={{ fontSize, color: textColor || undefined }} className="text-center font-[family-name:var(--font-space-grotesk)] font-light tracking-tight" />
  )
}
