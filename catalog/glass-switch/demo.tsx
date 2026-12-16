'use client'

import { GlassSwitch, type GlassSwitchProps } from '@/components/ui/glass-switch'

export default function GlassSwitchDemo(props: GlassSwitchProps) {
  return (
    <div className="flex w-full max-w-sm items-center justify-between rounded-3xl bg-gradient-to-br from-emerald-400 via-teal-500 to-sky-600 p-8 text-white">
      <span className="font-medium">Wi-Fi</span>
      <GlassSwitch {...props} aria-label="Wi-Fi" defaultChecked />
    </div>
  )
}
