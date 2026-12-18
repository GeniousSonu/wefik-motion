'use client'

import { StringPlanet, type StringPlanetProps } from '@/components/ui/string-planet'

type Props = StringPlanetProps & { bare?: boolean }

// `bare` is set when the docs lay their own page content over the background.
export default function StringPlanetDemo({ bare, ...props }: Props) {
  return (
    <StringPlanet {...props} className="flex h-full w-full justify-center pt-[9%]">
      {!bare && <p className="font-display text-4xl font-bold text-white uppercase drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)]">String Planet</p>}
    </StringPlanet>
  )
}
