'use client'

import { FlowField, type FlowFieldProps } from '@/components/ui/flow-field'

type Props = FlowFieldProps & { bare?: boolean; paletteName?: string }

const PALETTES: Record<string, string[]> = {
  Aurora: ['#7c5cff', '#22d3ee', '#34d399', '#f472b6'],
  Ember: ['#ff6a3d', '#ffb347', '#ff3d71', '#fff1c1'],
  Ocean: ['#0ea5e9', '#22d3ee', '#38bdf8', '#818cf8', '#2dd4bf'],
  Mono: ['#ffffff', '#a3a3a3', '#d4d4d4', '#737373'],
  Candy: ['#f472b6', '#a78bfa', '#60a5fa', '#fbbf24', '#34d399'],
  Forest: ['#4ade80', '#a3e635', '#2dd4bf', '#fde68a'],
  Ink: ['#1c1917', '#44403c', '#57534e', '#292524'],
}

// `bare` is set when the docs lay their own page content over the background.
export default function FlowFieldDemo({ bare, paletteName = 'Aurora', ...props }: Props) {
  return (
    <FlowField {...props} colors={PALETTES[paletteName] ?? PALETTES.Aurora} className="grid h-full w-full place-items-center">
      {!bare && (
        <p className={`font-display pointer-events-none text-4xl font-bold uppercase ${props.lightMode ? 'text-neutral-900' : 'text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)]'}`}>Flow field</p>
      )}
    </FlowField>
  )
}
