'use client'

import { useEffect, useState } from 'react'
import { RollingNumber, type RollingNumberProps } from '@/components/ui/rolling-number'

type Props = Omit<RollingNumberProps, 'style' | 'format'> & { fontSize?: number; style?: 'decimal' | 'currency' | 'percent' }

export default function RollingNumberDemo({ value, fontSize = 72, style = 'currency', ...props }: Props) {
  // A few orders come in, so there is something to see before anybody touches the slider.
  const [extra, setExtra] = useState(0)
  useEffect(() => {
    let turn = 0
    const timer = setInterval(() => setExtra((current) => current + [35, 120, 8, 64, 249][turn++ % 5]), 2200)
    return () => clearInterval(timer)
  }, [])
  const now = value + extra
  return (
    <div className="text-center">
      <p className="mb-2 text-sm text-neutral-600 dark:text-neutral-400">Raised for the harbour restoration</p>
      <RollingNumber
        {...props}
        value={style === 'percent' ? now / 10000 : now}
        format={style === 'currency' ? { style, currency: 'EUR', maximumFractionDigits: 0 } : { style }}
        style={{ fontSize: `min(${fontSize}px, 17cqi)` }}
        className="font-medium tracking-tight text-neutral-950 dark:text-white"
      />
    </div>
  )
}
