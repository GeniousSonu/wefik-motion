'use client'

import { useEffect, useState } from 'react'
import { VeilLoader, type VeilLoaderProps } from '@/components/ui/veil-loader'

const sample = '/images/3d-renders/copper-ribbons.webp'

export default function VeilLoaderDemo(props: VeilLoaderProps) {
  // Pretends to generate an image: waits a few seconds, then hands the card the picture.
  const [run, setRun] = useState(0)
  const [src, setSrc] = useState<string>()
  useEffect(() => {
    const timer = setTimeout(() => setSrc(sample), 3200)
    return () => {
      clearTimeout(timer)
      setSrc(undefined)
    }
  }, [run])

  return (
    <div className="grid w-full justify-items-center gap-4">
      <VeilLoader {...props} src={src} alt="Copper ribbons folding through the dark" className="w-[min(100%,22rem)]" />
      <button type="button" onClick={() => setRun((n) => n + 1)} className="rounded-full border border-border px-4 py-1.5 text-sm font-medium text-muted transition-colors hover:text-fg">
        Replay
      </button>
    </div>
  )
}
