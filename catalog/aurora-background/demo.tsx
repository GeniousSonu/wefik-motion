'use client'

import { AuroraBackground, type AuroraBackgroundProps } from '@/components/ui/aurora-background'

type Props = Omit<AuroraBackgroundProps, 'colors'> & { color1?: string; color2?: string; color3?: string }

export default function AuroraBackgroundDemo({ color1 = '#a3e635', color2 = '#22d3ee', color3 = '#3f5c10', ...props }: Props) {
  return (
    <AuroraBackground {...props} colors={[color1, color2, color3]} className="grid h-64 w-full place-items-center rounded-2xl">
      <p className="font-display text-3xl font-bold uppercase">Northern lights</p>
    </AuroraBackground>
  )
}
