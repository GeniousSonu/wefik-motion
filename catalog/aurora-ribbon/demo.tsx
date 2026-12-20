'use client'

import { AuroraRibbon, type AuroraRibbonProps } from '@/components/ui/aurora-ribbon'

type Props = AuroraRibbonProps & { bare?: boolean }

// `bare` is set when the docs lay their own page content over the background.
export default function AuroraRibbonDemo({ bare, ...props }: Props) {
  return (
    <AuroraRibbon {...props} className="grid h-full w-full place-items-center">
      {!bare && <p className="font-display text-4xl font-bold text-white uppercase drop-shadow-[0_2px_12px_rgba(0,0,0,0.55)]">Aurora Ribbon</p>}
    </AuroraRibbon>
  )
}
