'use client'

import { MoireRings, type MoireRingsProps } from '@/components/ui/moire-rings'

type Props = MoireRingsProps & { bare?: boolean; paletteName?: string }

const PALETTES: Record<string, string[]> = {
  Prism: ['#22d3ee', '#f472b6', '#facc15', '#a78bfa'],
  Mono: ['#ffffff', '#d4d4d4', '#a3a3a3', '#737373'],
  Fire: ['#f97316', '#ef4444', '#facc15', '#fb7185'],
  Ocean: ['#38bdf8', '#2dd4bf', '#818cf8', '#22d3ee'],
  Ink: ['#1c1917', '#292524', '#44403c', '#57534e'],
}

// `bare` is set when the docs lay their own page content over the background.
export default function MoireRingsDemo({ bare, paletteName = 'Prism', ...props }: Props) {
  return (
    <MoireRings {...props} colors={PALETTES[paletteName] ?? PALETTES.Prism} className="grid h-full w-full place-items-center">
      {!bare && (
        <p className={`font-display pointer-events-none text-4xl font-bold uppercase ${props.lightMode ? 'text-neutral-900' : 'text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]'}`}>Moiré rings</p>
      )}
    </MoireRings>
  )
}
