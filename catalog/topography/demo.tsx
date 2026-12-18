'use client'

import { Topography, type TopographyProps } from '@/components/ui/topography'

type Props = TopographyProps & { bare?: boolean }

// `bare` is set when the docs lay their own page content over the background.
export default function TopographyDemo({ bare, ...props }: Props) {
  return (
    <div className="h-full w-full" style={{ background: props.lightMode ? '#f6f4ef' : '#05070d' }}>
      <Topography {...props} className="grid h-full w-full place-items-center">
        {!bare && (
          <p className={`font-display text-4xl font-bold uppercase ${props.lightMode ? 'text-neutral-900' : 'text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)]'}`}>
            Topography
          </p>
        )}
      </Topography>
    </div>
  )
}
