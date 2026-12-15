'use client'

import { TextScramble, type TextScrambleProps } from '@/components/ui/text-scramble'

export default function TextScrambleDemo(props: TextScrambleProps) {
  // A new key replays the effect whenever a control changes.
  return <TextScramble key={JSON.stringify(props)} {...props} className="font-mono text-3xl" />
}
