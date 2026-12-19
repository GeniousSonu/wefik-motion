'use client'

import type { LineFigureProps } from '@/components/ui/line-figure'
import { LinePins } from '@/components/ui/line-pins'

export default function LinePinsDemo(props: LineFigureProps) {
  return <LinePins {...props} className="aspect-auto h-full min-h-56" />
}
