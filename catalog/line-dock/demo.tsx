'use client'

import type { LineFigureProps } from '@/components/ui/line-figure'
import { LineDock } from '@/components/ui/line-dock'

export default function LineDockDemo(props: LineFigureProps) {
  return <LineDock {...props} className="aspect-auto h-full min-h-56" />
}
