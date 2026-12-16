'use client'

import { GlassCard, type GlassCardProps } from '@/components/ui/glass-card'

export default function GlassCardDemo(props: GlassCardProps) {
  return (
    <div className="grid w-full max-w-sm place-items-center rounded-3xl bg-gradient-to-br from-fuchsia-500 via-indigo-500 to-cyan-400 p-8">
      <GlassCard {...props} header="Display" className="w-full">
        <p className="text-sm opacity-80">Brightness, contrast and night shift live here.</p>
      </GlassCard>
    </div>
  )
}
