'use client'

import { CharacterReveal, type CharacterRevealProps } from '@/components/ui/character-reveal'

export default function CharacterRevealDemo(props: CharacterRevealProps) {
  // A new key replays the effect whenever a control changes.
  return <CharacterReveal key={JSON.stringify(props)} {...props} className="text-3xl font-semibold" />
}
