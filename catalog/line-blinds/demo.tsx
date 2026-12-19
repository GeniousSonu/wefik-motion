'use client'

import type { LineFigureProps } from '@/components/ui/line-figure'
import { LineBlinds } from '@/components/ui/line-blinds'

export default function LineBlindsDemo(props: LineFigureProps) {
  return <LineBlinds {...props} className="aspect-auto h-full min-h-56" />
}
