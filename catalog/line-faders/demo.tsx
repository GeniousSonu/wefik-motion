'use client'

import type { LineFigureProps } from '@/components/ui/line-figure'
import { LineFaders } from '@/components/ui/line-faders'

export default function LineFadersDemo(props: LineFigureProps) {
  return <LineFaders {...props} className="aspect-auto h-full min-h-56" />
}
