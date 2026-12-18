'use client'

import { CharacterReveal, type CharacterRevealProps } from '@/components/ui/character-reveal'

type Props = CharacterRevealProps & { fontSize?: number; textColor?: string }

export default function CharacterRevealDemo({ fontSize = 24, textColor, ...props }: Props) {
  // A new key replays the effect whenever a control changes.
  return <CharacterReveal key={JSON.stringify({ ...props, fontSize, textColor })} {...props} style={{ fontSize, color: textColor }} className="font-[family-name:var(--font-space-grotesk)] font-light tracking-tight" />
}
