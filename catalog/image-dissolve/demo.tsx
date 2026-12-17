'use client'

import { ImageDissolve, type ImageDissolveProps } from '@/components/ui/image-dissolve'

type Props = Pick<ImageDissolveProps, 'progress' | 'grain'> & { scrub?: boolean }

const picture = { from: '/images/3d-renders/navy-plates.webp', to: '/images/3d-renders/ember-shards.webp', alt: 'Dark navy plates over ember shards' }

/** Greyed-out lines that make the stage read as a page. */
function Lines({ widths }: { widths: string[] }) {
  return (
    <div aria-hidden="true" className="space-y-3">
      {widths.map((width, index) => (
        <div key={index} className="h-2.5 rounded-full bg-neutral-500/20" style={{ width }} />
      ))}
    </div>
  )
}

export default function ImageDissolveDemo({ scrub = true, progress = 0.5, grain }: Props) {
  if (!scrub) {
    return (
      <div className="grid min-h-full w-full place-items-center">
        <ImageDissolve {...picture} progress={progress} grain={grain} className="w-full max-w-md rounded-2xl" />
      </div>
    )
  }

  // The stage scrolls like a page and the picture sits partway down it, out of sight at first.
  return (
    <div className="mx-auto flex min-h-[1450px] w-full max-w-md flex-col justify-between py-4">
      <div className="space-y-6">
        <p className="text-sm font-medium text-muted">Scroll down ↓</p>
        <Lines widths={['100%', '92%', '97%', '60%']} />
      </div>
      <ImageDissolve {...picture} grain={grain} className="w-full rounded-2xl" />
      <Lines widths={['96%', '100%', '88%', '94%', '45%']} />
    </div>
  )
}
