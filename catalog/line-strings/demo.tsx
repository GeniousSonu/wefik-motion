'use client'

import type { LineFigureProps } from '@/components/ui/line-figure'
import { LineStrings } from '@/components/ui/line-strings'

export default function LineStringsDemo(props: LineFigureProps) {
  return <LineStrings {...props} className="aspect-auto h-full min-h-56" />
}
