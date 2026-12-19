'use client'

import type { LineFigureProps } from '@/components/ui/line-figure'
import { LinePlatter } from '@/components/ui/line-platter'

export default function LinePlatterDemo(props: LineFigureProps) {
  return <LinePlatter {...props} className="aspect-auto h-full min-h-56" />
}
