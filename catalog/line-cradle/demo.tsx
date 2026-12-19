'use client'

import type { LineFigureProps } from '@/components/ui/line-figure'
import { LineCradle } from '@/components/ui/line-cradle'

export default function LineCradleDemo(props: LineFigureProps) {
  return <LineCradle {...props} className="aspect-auto h-full min-h-56" />
}
