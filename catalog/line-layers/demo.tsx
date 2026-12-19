'use client'

import type { LineFigureProps } from '@/components/ui/line-figure'
import { LineLayers } from '@/components/ui/line-layers'

export default function LineLayersDemo(props: LineFigureProps) {
  return <LineLayers {...props} className="aspect-auto h-full min-h-56" />
}
