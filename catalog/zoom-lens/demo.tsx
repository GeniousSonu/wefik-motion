'use client'

import { ZoomLens, type ZoomLensProps } from '@/components/ui/zoom-lens'

type DemoProps = Pick<ZoomLensProps, 'lensSize' | 'zoom'>

export default function ZoomLensDemo({ lensSize = 150, zoom = 3 }: DemoProps) {
  return (
    <div className="flex h-full w-full items-center justify-center p-6">
      <ZoomLens
        src="/images/macro/crystal-colour.webp"
        alt="Colourful crystals up close"
        lensSize={lensSize}
        zoom={zoom}
        className="w-full max-w-sm overflow-hidden rounded-2xl"
        style={{ height: 340 }}
      />
    </div>
  )
}
