'use client'

import type { LineFigureProps } from '@/components/ui/line-figure'
import { LineGears } from '@/components/ui/line-gears'

export default function LineGearsDemo(props: LineFigureProps) {
  return <LineGears {...props} className="aspect-auto h-full min-h-56" />
}
