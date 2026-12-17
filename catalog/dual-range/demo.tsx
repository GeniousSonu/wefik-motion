'use client'

import { useState } from 'react'
import { DualRange, type DualRangeProps } from '@/components/ui/dual-range'

export default function DualRangeDemo(props: DualRangeProps) {
  const [price, setPrice] = useState<[number, number]>([25, 70])
  return (
    <div className="w-full max-w-sm space-y-3 pt-6">
      <div className="flex justify-between text-sm font-medium">
        <span>Range</span>
        <span className="tabular-nums text-muted">
          {price[0]} to {price[1]}
        </span>
      </div>
      <DualRange {...props} label="Range" value={price} onValueChange={setPrice} />
    </div>
  )
}
