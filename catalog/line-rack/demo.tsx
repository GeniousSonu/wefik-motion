'use client'

import { LineRack, type LineRackProps } from '@/components/ui/line-rack'

export default function LineRackDemo(props: LineRackProps) {
  return <LineRack {...props} className="aspect-auto h-full min-h-56" />
}
