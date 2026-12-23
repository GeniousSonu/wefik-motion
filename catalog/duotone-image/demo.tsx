'use client'

import { DuotoneImage, type DuotoneImageProps } from '@/components/ui/duotone-image'

type DemoProps = Pick<DuotoneImageProps, 'shadowColor' | 'highlightColor' | 'clear' | 'duration'>

export default function DuotoneImageDemo({
  shadowColor = '#1a1a2e',
  highlightColor = '#e8c547',
  clear = false,
  duration = 500,
}: DemoProps) {
  return (
    <div className="flex h-full w-full items-center justify-center p-6">
      <DuotoneImage
        src="/images/landscapes/heather-mist.webp"
        alt="Heather and mist"
        shadowColor={shadowColor}
        highlightColor={highlightColor}
        clear={clear}
        duration={duration}
        className="w-full max-w-md overflow-hidden rounded-2xl"
        style={{ height: 340 }}
      />
    </div>
  )
}
