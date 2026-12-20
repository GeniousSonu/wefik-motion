'use client'

import { GlassSearch, type GlassSearchProps } from '@/components/ui/glass-search'
import { GlassScene } from '../glass-scene'

export default function GlassSearchDemo(props: GlassSearchProps) {
  return (
    <GlassScene tone="cyan" className="text-white">
      <GlassSearch {...props} />
    </GlassScene>
  )
}
