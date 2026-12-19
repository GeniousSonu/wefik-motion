'use client'

import type { LineFigureProps } from '@/components/ui/line-figure'
import { LineKeys } from '@/components/ui/line-keys'

export default function LineKeysDemo(props: LineFigureProps) {
  return <LineKeys {...props} className="aspect-auto h-full min-h-56" />
}
