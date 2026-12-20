'use client'

import { Caustics, type CausticsProps } from '@/components/ui/caustics'

type Props = CausticsProps & { bare?: boolean }

// `bare` is set when the docs lay their own page content over the background.
export default function CausticsDemo({ bare, ...props }: Props) {
  return (
    <Caustics {...props} className="grid h-full w-full place-items-center">
      {!bare && <p className="font-display text-4xl font-bold text-white uppercase drop-shadow-[0_2px_12px_rgba(0,0,0,0.55)]">Caustics</p>}
    </Caustics>
  )
}
