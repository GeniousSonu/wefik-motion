'use client'

import { TextScramble, type TextScrambleProps } from '@/components/ui/text-scramble'

type Props = TextScrambleProps & { fontSize?: number; textColor?: string }

export default function TextScrambleDemo({ fontSize = 24, textColor, ...props }: Props) {
  // A new key replays the effect whenever a control changes.
  return <TextScramble key={JSON.stringify({ ...props, fontSize, textColor })} {...props} style={{ fontSize, color: textColor }} className="font-[family-name:var(--font-jetbrains-mono)] font-normal" />
}
