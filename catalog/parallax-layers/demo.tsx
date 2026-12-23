'use client'

import { ParallaxLayers, type ParallaxLayersProps } from '@/components/ui/parallax-layers'

export default function ParallaxLayersDemo({ headline = 'Into the deep', caption = 'Scroll to explore', height = 500, ...props }: ParallaxLayersProps) {
  return (
    <div className="w-full" style={{ minHeight: 1600 }}>
      <ParallaxLayers
        {...props}
        headline={headline}
        caption={caption}
        height={height}
        layers={[
          { src: '/images/landscapes/heather-mist.webp', depth: 0.05, position: 'center bottom' },
          { src: '/images/mountains/dark-ridge.webp', depth: 0.4, position: 'center' },
        ]}
      />

      <div className="mx-auto max-w-xl px-8 py-20">
        <p className="mb-16 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
          Layers at different depths create the sense of a physical scene. The image in the back moves
          the least, the foreground the most.
        </p>
      </div>

      <ParallaxLayers
        {...props}
        headline="Storm valley"
        caption="Scottish Highlands, 2023"
        height={height}
        layers={[
          { src: '/images/landscapes/storm-valley.webp', depth: 0.1, position: 'center' },
          { src: '/images/landscapes/stormy-fields.webp', depth: 0.6, position: 'center bottom' },
        ]}
      />

      <div className="mx-auto max-w-xl px-8 py-20">
        <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
          A second scene at a different palette shows how layers from the same location read as a single world.
        </p>
      </div>
    </div>
  )
}
