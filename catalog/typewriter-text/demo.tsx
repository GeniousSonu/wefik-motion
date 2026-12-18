'use client'

import { TypewriterText, type TypewriterTextProps } from '@/components/ui/typewriter-text'

type Props = TypewriterTextProps & { fontSize?: number; textColor?: string }

export default function TypewriterTextDemo({ fontSize = 24, textColor, ...props }: Props) {
  // A new key replays the effect whenever a control changes.
  return (
    <span className="text-center font-[family-name:var(--font-jetbrains-mono)] font-normal tracking-tight" style={{ fontSize, color: textColor || undefined }}>
      <span className="opacity-50">We make </span>
      <TypewriterText key={JSON.stringify({ ...props, fontSize, textColor })} {...props} />
    </span>
  )
}
