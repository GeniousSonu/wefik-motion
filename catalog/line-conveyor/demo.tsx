'use client'

import type { LineFigureProps } from '@/components/ui/line-figure'
import { LineConveyor } from '@/components/ui/line-conveyor'

export default function LineConveyorDemo(props: LineFigureProps) {
  return <LineConveyor {...props} className="aspect-auto h-full min-h-56" />
}
