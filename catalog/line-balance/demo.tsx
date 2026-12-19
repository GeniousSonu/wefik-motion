'use client'

import type { LineFigureProps } from '@/components/ui/line-figure'
import { LineBalance } from '@/components/ui/line-balance'

export default function LineBalanceDemo(props: LineFigureProps) {
  return <LineBalance {...props} className="aspect-auto h-full min-h-56" />
}
