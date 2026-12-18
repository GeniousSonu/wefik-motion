'use client'

import { GradientAscii, type GradientAsciiProps } from '@/components/ui/gradient-ascii'

type Props = Omit<GradientAsciiProps, 'colors'> & { color1?: string; color2?: string; color3?: string; color4?: string; bare?: boolean }

// `bare` is set when the docs lay their own page content over the background.
export default function GradientAsciiDemo({ color1, color2, color3, color4, bare, ...props }: Props) {
  const colors = [color1, color2, color3, color4].filter((color): color is string => Boolean(color))
  return (
    <GradientAscii
      {...props}
      colors={colors.length ? colors : undefined}
      className="grid h-full w-full place-items-center"
      style={{ background: props.lightMode ? '#f6f4ef' : '#05060f' }}
    >
      {!bare && (
        <p className={`font-display text-4xl font-bold uppercase ${props.lightMode ? 'text-neutral-900' : 'text-white'}`}>Gradient ASCII</p>
      )}
    </GradientAscii>
  )
}
