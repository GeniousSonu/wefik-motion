'use client'

import { ParticleRays, type ParticleRaysProps } from '@/components/ui/particle-rays'

type Props = ParticleRaysProps & { bare?: boolean }

// `bare` is set when the docs lay their own page content over the background.
export default function ParticleRaysDemo({ bare, ...props }: Props) {
  return (
    <ParticleRays {...props} className="grid h-full w-full place-items-center">
      {!bare && <p className={`font-display text-4xl font-bold uppercase ${props.lightMode ? 'text-neutral-900' : 'text-white'}`}>Light you can touch</p>}
    </ParticleRays>
  )
}
