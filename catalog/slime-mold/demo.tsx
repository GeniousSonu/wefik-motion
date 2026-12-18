'use client'

import { SlimeMold, type SlimeMoldProps } from '@/components/ui/slime-mold'

type Props = SlimeMoldProps & { bare?: boolean }

// `bare` is set when the docs lay their own page content over the background.
export default function SlimeMoldDemo({ bare, ...props }: Props) {
  return (
    <SlimeMold {...props} className="grid h-full w-full place-items-center">
      {!bare && <p className="font-display pointer-events-none text-4xl font-bold text-white uppercase drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]">Slime mold</p>}
    </SlimeMold>
  )
}
