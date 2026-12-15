'use client'

import { TiltCard, type TiltCardProps } from '@/components/ui/tilt-card'

export default function TiltCardDemo(props: TiltCardProps) {
  return (
    <TiltCard {...props} className="flex h-56 w-72 flex-col justify-end bg-gradient-to-br from-[#3f5c10] to-[#0a0a0a] p-6 text-white">
      <h3 className="text-xl font-semibold">Wefik Motion</h3>
      <p className="text-sm text-neutral-300">Move across the card</p>
    </TiltCard>
  )
}
