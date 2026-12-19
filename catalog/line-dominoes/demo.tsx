'use client'

import type { LineFigureProps } from '@/components/ui/line-figure'
import { LineDominoes } from '@/components/ui/line-dominoes'

export default function LineDominoesDemo(props: LineFigureProps) {
  return <LineDominoes {...props} className="aspect-auto h-full min-h-56" />
}
