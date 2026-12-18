'use client'

import { useEffect, useState } from 'react'
import { RingLoader, type RingLoaderProps } from '@/components/ui/ring-loader'

type Props = RingLoaderProps & { progress?: boolean }

export default function RingLoaderDemo({ progress = false, ...props }: Props) {
  // With progress on, the ring fills and starts over so the percentage can be seen working.
  const [value, setValue] = useState(0)
  useEffect(() => {
    if (!progress) return
    const timer = setInterval(() => setValue((current) => (current >= 100 ? 0 : Math.min(100, current + 8 + Math.random() * 14))), 700)
    return () => clearInterval(timer)
  }, [progress])
  return <RingLoader {...props} value={progress ? value : undefined} />
}
