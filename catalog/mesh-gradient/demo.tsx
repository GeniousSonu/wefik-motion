'use client'

import { MeshGradient, type MeshGradientProps } from '@/components/ui/mesh-gradient'

type Props = MeshGradientProps & { bare?: boolean; paletteName?: string }

const PALETTES: Record<string, string[]> = {
  Dusk: ['#6366f1', '#ec4899', '#22d3ee', '#f59e0b'],
  Sunrise: ['#f97316', '#f43f5e', '#fbbf24', '#a855f7'],
  Ocean: ['#0ea5e9', '#2563eb', '#14b8a6', '#6366f1'],
  Mint: ['#10b981', '#06b6d4', '#a3e635', '#3b82f6'],
  Berry: ['#d946ef', '#e11d48', '#7c3aed', '#fb7185'],
  Mono: ['#ffffff', '#9ca3af', '#e5e7eb', '#6b7280'],
  Pastel: ['#fbcfe8', '#bfdbfe', '#fde68a', '#bbf7d0'],
}

// `bare` is set when the docs lay their own page content over the background.
export default function MeshGradientDemo({ bare, paletteName = 'Dusk', ...props }: Props) {
  const pale = props.glow === false
  return (
    <MeshGradient {...props} colors={PALETTES[paletteName] ?? PALETTES.Dusk} className="grid h-full w-full place-items-center">
      {!bare && <p className={`font-display pointer-events-none text-4xl font-bold uppercase ${pale ? 'text-neutral-900' : 'text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]'}`}>Mesh gradient</p>}
    </MeshGradient>
  )
}
