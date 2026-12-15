'use client'

import { AuroraBackground, type AuroraBackgroundProps } from '@/components/ui/aurora-background'

export default function AuroraBackgroundDemo(props: AuroraBackgroundProps) {
  return (
    <AuroraBackground {...props} className="grid h-64 w-full place-items-center rounded-2xl">
      <p className="font-display text-3xl font-bold uppercase">Northern lights</p>
    </AuroraBackground>
  )
}
