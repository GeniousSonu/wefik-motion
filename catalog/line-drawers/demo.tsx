'use client'

import type { LineFigureProps } from '@/components/ui/line-figure'
import { LineDrawers } from '@/components/ui/line-drawers'

export default function LineDrawersDemo(props: LineFigureProps) {
  return <LineDrawers {...props} className="aspect-auto h-full min-h-56" />
}
