'use client'

import { FlutedGlass, type FlutedGlassProps } from '@/components/ui/fluted-glass'

type Props = FlutedGlassProps & { bare?: boolean }

// `bare` is set when the docs lay their own page content over the background.
export default function FlutedGlassDemo({ bare, ...props }: Props) {
  return (
    <FlutedGlass {...props} className="grid h-full w-full place-items-center">
      {!bare && <p className="font-display text-4xl font-bold text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]">Fluted glass</p>}
    </FlutedGlass>
  )
}
