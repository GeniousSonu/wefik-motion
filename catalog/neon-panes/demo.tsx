'use client'

import { NeonPanes, type NeonPanesProps } from '@/components/ui/neon-panes'

type Props = NeonPanesProps & { bare?: boolean }

// `bare` is set when the docs lay their own page content over the background.
export default function NeonPanesDemo({ bare, ...props }: Props) {
  return (
    <NeonPanes {...props} className="grid h-full w-full place-items-center">
      {!bare && <p className="font-display text-4xl font-bold text-white uppercase drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)]">Neon Panes</p>}
    </NeonPanes>
  )
}
