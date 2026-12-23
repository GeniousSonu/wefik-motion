'use client'

import { MaskReveal, type MaskRevealProps } from '@/components/ui/mask-reveal'

type DemoProps = Pick<MaskRevealProps, 'shape' | 'duration'>

export default function MaskRevealDemo({ shape = 'circle', duration = 900 }: DemoProps) {
  return (
    <div className="flex h-full w-full items-center justify-center p-6">
      <MaskReveal
        src="/images/mountains/snow-summit.webp"
        alt="Snow-covered mountain summit"
        shape={shape}
        duration={duration}
        className="w-full max-w-md overflow-hidden rounded-2xl"
        style={{ height: 340 }}
      />
    </div>
  )
}
