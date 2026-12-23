'use client'

import { LineReveal, type LineRevealProps } from '@/components/ui/line-reveal'

export default function LineRevealDemo({ fontSize = 40, ...props }: LineRevealProps & { fontSize?: number }) {
  return <LineReveal {...props} style={{ fontSize: `min(${fontSize}px, 8.5cqi)` }} className="w-full max-w-2xl leading-[1.15] font-medium tracking-tight text-neutral-950 dark:text-white" />
}
