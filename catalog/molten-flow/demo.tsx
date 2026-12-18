'use client'

import { MoltenFlow, type MoltenFlowProps } from '@/components/ui/molten-flow'

type Props = MoltenFlowProps & { bare?: boolean }

// `bare` is set when the docs lay their own page content over the background.
export default function MoltenFlowDemo({ bare, ...props }: Props) {
  return (
    <MoltenFlow {...props} className="grid h-full w-full place-items-center">
      {!bare && <p className="font-display text-4xl font-bold text-white uppercase drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)]">Molten flow</p>}
    </MoltenFlow>
  )
}
