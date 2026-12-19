'use client'

import type { LineFigureProps } from '@/components/ui/line-figure'
import { LineLift } from '@/components/ui/line-lift'

export default function LineLiftDemo(props: LineFigureProps) {
  return <LineLift {...props} className="aspect-auto h-full min-h-56" />
}
