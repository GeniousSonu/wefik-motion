'use client'

import { BlurText, type BlurTextProps } from '@/components/ui/blur-text'

export default function BlurTextDemo({ fontSize = 48, ...props }: BlurTextProps & { fontSize?: number }) {
  return <BlurText {...props} style={{ fontSize: `min(${fontSize}px, 11cqi)` }} className="max-w-2xl text-center leading-[1.1] font-medium tracking-tight text-balance text-neutral-950 dark:text-white" />
}
