'use client'

import { DitherField, type DitherFieldProps } from '@/components/ui/dither-field'

type Props = DitherFieldProps & { bare?: boolean }

// `bare` is set when the docs lay their own page content over the background.
export default function DitherFieldDemo({ bare, ...props }: Props) {
  return (
    <DitherField {...props} className="grid h-full w-full place-items-center">
      {!bare && <p className="font-display text-4xl font-bold text-white uppercase drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]">Dither field</p>}
    </DitherField>
  )
}
