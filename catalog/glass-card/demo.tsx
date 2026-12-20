'use client'

import { GlassCard, type GlassCardProps } from '@/components/ui/glass-card'
import { GlassScene } from '../glass-scene'

export default function GlassCardDemo(props: GlassCardProps) {
  return (
    <GlassScene tone="rose">
      <GlassCard {...props} className="w-[min(100%,19rem)]">
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element -- demo artwork */}
          <img src="/images/flowers/gerbera.webp" alt="" className="size-14 shrink-0 rounded-xl object-cover shadow-md" />
          <div className="min-w-0">
            <p className="text-xs opacity-70">Now playing</p>
            <p className="truncate font-semibold">Slow Light</p>
            <p className="truncate text-sm opacity-70">Field Notes</p>
          </div>
        </div>
        <div className="mt-4 h-1 rounded-full bg-current/20">
          <div className="h-full w-2/5 rounded-full bg-current" />
        </div>
        <div className="mt-1.5 flex justify-between text-[11px] tabular-nums opacity-60">
          <span>1:24</span>
          <span>3:52</span>
        </div>
      </GlassCard>
    </GlassScene>
  )
}
