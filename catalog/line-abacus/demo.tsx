'use client'

import type { LineFigureProps } from '@/components/ui/line-figure'
import { LineAbacus } from '@/components/ui/line-abacus'

export default function LineAbacusDemo(props: LineFigureProps) {
  return <LineAbacus {...props} className="aspect-auto h-full min-h-56" />
}
