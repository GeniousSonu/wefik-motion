'use client'

import { OutlineText, type OutlineTextProps } from '@/components/ui/outline-text'

export default function OutlineTextDemo({ filled = true, line, ...props }: OutlineTextProps & { filled?: boolean; line?: string }) {
  return <OutlineText {...props} fill={filled ? 'currentColor' : 'none'} stroke={line || 'currentColor'} className="font-[family-name:var(--font-instrument-serif)] text-neutral-950 dark:text-white" />
}
