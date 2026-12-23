'use client'

import { RetroFloor, type RetroFloorProps } from '@/components/ui/retro-floor'

export default function RetroFloorDemo(props: RetroFloorProps) {
  return (
    <RetroFloor {...props} className="grid h-full w-full place-items-center">
      <div className="pointer-events-none space-y-2 text-center text-white" style={{ marginTop: '-10%' }}>
        <p className="text-xs tracking-[0.4em] text-pink-400 uppercase" style={{ fontVariantNumeric: 'tabular-nums' }}>
          Wefik&nbsp;Records
        </p>
        <h1 className="text-5xl font-black uppercase leading-none tracking-tight">
          Neon nights
        </h1>
        <p className="text-pink-300 text-sm tracking-widest uppercase">Volume III out now</p>
      </div>
    </RetroFloor>
  )
}
