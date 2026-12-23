'use client'

import { LiquidImage, type LiquidImageProps } from '@/components/ui/liquid-image'

type DemoProps = Pick<LiquidImageProps, 'strength' | 'frequency'>

export default function LiquidImageDemo({ strength = 20, frequency = 0.015 }: DemoProps) {
  return (
    <div className="flex h-full w-full items-center justify-center p-6">
      <LiquidImage
        src="/images/landscapes/rolling-meadows.webp"
        alt="Rolling meadows"
        strength={strength}
        frequency={frequency}
        className="w-full max-w-md overflow-hidden rounded-2xl"
        style={{ height: 340 }}
      />
    </div>
  )
}
