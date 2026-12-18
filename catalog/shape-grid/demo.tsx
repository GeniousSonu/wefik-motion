'use client'

import { ShapeGrid, type ShapeGridColor, type ShapeGridProps } from '@/components/ui/shape-grid'

type Props = ShapeGridProps & { bare?: boolean; paletteName?: string }

const PALETTES: Record<string, ShapeGridColor[] | undefined> = {
  Confetti: undefined,
  Mono: ['#e5e7eb', '#9ca3af', '#6b7280', '#d1d5db', ['#f9fafb', '#9ca3af']],
  Ocean: ['#06b6d4', '#60a5fa', '#34d399', '#38bdf8', ['#06b6d4', '#6366f1'], ['#22c55e', '#06b6d4'], ['#3b82f6', '#8b5cf6']],
  Sunset: ['#f97316', '#ef4444', '#facc15', '#ec4899', ['#f97316', '#ef4444'], ['#ec4899', '#8b5cf6'], ['#facc15', '#f97316']],
  Ink: ['#1c1917', '#44403c', '#292524', '#57534e', ['#1c1917', '#57534e']],
}

// `bare` is set when the docs lay their own page content over the background.
export default function ShapeGridDemo({ bare, paletteName = 'Confetti', ...props }: Props) {
  const dark = paletteName !== 'Ink'
  return (
    <ShapeGrid {...props} palette={PALETTES[paletteName]} className="grid h-full w-full place-items-center">
      {!bare && (
        <p data-shape-mask className={`font-display text-4xl font-bold uppercase ${dark ? 'text-white' : 'text-neutral-900'}`}>
          Shape grid
        </p>
      )}
    </ShapeGrid>
  )
}
