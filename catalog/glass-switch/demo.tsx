'use client'

import { GlassCard } from '@/components/ui/glass-card'
import { GlassSwitch, type GlassSwitchProps } from '@/components/ui/glass-switch'
import { GlassScene } from '../glass-scene'

export default function GlassSwitchDemo(props: GlassSwitchProps) {
  return (
    <GlassScene tone="lime" className="@container p-3">
      <GlassCard theme={props.theme} padded={false} refract={false} className="grid w-[min(100%,20rem)] gap-1 px-4 py-2 @[18rem]:px-5 @[18rem]:py-3">
        <label className="flex items-center justify-between gap-4 font-medium">
          <span className="sr-only @[18rem]:not-sr-only">Wi-Fi</span>
          <GlassSwitch {...props} aria-label="Wi-Fi" />
        </label>
        <label className="flex items-center justify-between gap-4 font-medium">
          <span className="sr-only @[18rem]:not-sr-only">Bluetooth</span>
          <GlassSwitch theme={props.theme} defaultChecked aria-label="Bluetooth" />
        </label>
      </GlassCard>
    </GlassScene>
  )
}
