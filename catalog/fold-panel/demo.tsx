'use client'

import { useEffect, useState } from 'react'
import { FoldPanel, type FoldPanelProps } from '@/components/ui/fold-panel'

export default function FoldPanelDemo({ defaultOpen = false, ...props }: FoldPanelProps) {
  const [open, setOpen] = useState(defaultOpen)
  // It opens once by itself, so the preview shows what it is for.
  useEffect(() => {
    const timer = setTimeout(() => setOpen(true), 900)
    return () => clearTimeout(timer)
  }, [])
  return (
    <div className="flex h-[26rem] w-full items-start justify-center font-[family-name:var(--font-instrument-serif)] max-md:h-[24rem]">
      <FoldPanel
        {...props}
        open={open}
        onOpenChange={setOpen}
        className="max-w-80"
        cover={
          <div className="flex items-end justify-between p-6">
            <p className="text-3xl leading-none">Midsummer supper</p>
            <p className="text-lg text-neutral-600 italic">{open ? 'Close' : 'Open'}</p>
          </div>
        }
        folds={[
          <img key="picture" src="/images/landscapes/rolling-meadows.webp" alt="Meadow in the evening" className="h-28 w-full object-cover" />,
          <div key="when" className="p-6 text-xl leading-snug">
            Saturday 14 June
            <br />
            From four until the light goes
          </div>,
          <div key="where" className="p-6 text-xl leading-snug">
            The long table behind the boathouse. Bring a chair and something to share.
          </div>,
        ]}
      />
    </div>
  )
}
