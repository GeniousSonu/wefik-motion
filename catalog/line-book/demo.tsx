'use client'

import type { LineFigureProps } from '@/components/ui/line-figure'
import { LineBook } from '@/components/ui/line-book'

export default function LineBookDemo(props: LineFigureProps) {
  return <LineBook {...props} className="aspect-auto h-full min-h-56" />
}
