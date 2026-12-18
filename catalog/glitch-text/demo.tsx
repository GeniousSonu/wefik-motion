'use client'

import { GlitchText, type GlitchTextProps } from '@/components/ui/glitch-text'

type Props = GlitchTextProps & { fontSize?: number; textColor?: string }

export default function GlitchTextDemo({ fontSize = 24, textColor, ...props }: Props) {
  // A new key replays the effect whenever a control changes.
  return (
    <GlitchText key={JSON.stringify({ ...props, fontSize, textColor })} {...props} style={{ fontSize, color: textColor || undefined }} className="font-[family-name:var(--font-jetbrains-mono)] font-normal tracking-[0.22em] uppercase" />
  )
}
