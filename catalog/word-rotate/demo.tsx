'use client'

import { cn } from '@/lib/utils'
import { WordRotate, type WordRotateProps } from '@/components/ui/word-rotate'

type Props = WordRotateProps & { fontSize?: number; textColor?: string }

export default function WordRotateDemo({ fontSize = 28, textColor, ...props }: Props) {
  // A new key replays the effect whenever a control changes.
  return (
    <WordRotate
      key={JSON.stringify({ ...props, fontSize, textColor })}
      {...props}
      style={{ fontSize, color: textColor || undefined }}
      className="text-center font-[family-name:var(--font-space-grotesk)] font-light tracking-tight text-neutral-500 dark:text-neutral-400"
      wordClassName={cn('font-[family-name:var(--font-instrument-serif)] text-[1.2em] font-normal text-neutral-950 italic dark:text-white', props.wordClassName)}
    />
  )
}
