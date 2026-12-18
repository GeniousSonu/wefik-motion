'use client'

import { LightLines, type LightLinesProps } from '@/components/ui/light-lines'

type Props = LightLinesProps & { bare?: boolean }

// How light a hex colour looks, from 0 to 1.
const lightness = (hex = '#000000') => {
  const raw = hex.replace(/^#/, '')
  const value = parseInt(raw.length === 3 ? raw.replace(/./g, '$&$&') : raw, 16) || 0
  return (0.2126 * ((value >> 16) & 255) + 0.7152 * ((value >> 8) & 255) + 0.0722 * (value & 255)) / 255
}

// `bare` is set when the docs lay their own page content over the background.
export default function LightLinesDemo({ bare, ...props }: Props) {
  const pale = (lightness(props.gradientFrom) + lightness(props.gradientTo)) / 2 > 0.7
  return (
    <LightLines {...props} className="grid h-full w-full place-items-center">
      {!bare && <p className={`font-display text-4xl font-bold uppercase ${pale ? 'text-neutral-900' : 'text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]'}`}>Light lines</p>}
    </LightLines>
  )
}
