'use client'

import { useEffect, useState } from 'react'
import { SplitFlap, type SplitFlapProps } from '@/components/ui/split-flap'

const boards = [
  [['Lisbon', '14:05', 'B12'], ['Oslo', '14:20', 'A03'], ['Kyoto', '14:45', 'C27']],
  [['Lisbon', '14:05', 'B14'], ['Oslo', '14:35', 'A03'], ['Dakar', '15:10', 'C08']],
]

export default function SplitFlapDemo({ text, fontSize = 30, ...props }: SplitFlapProps & { fontSize?: number }) {
  const [board, setBoard] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setBoard((current) => 1 - current), 6000)
    return () => clearInterval(timer)
  }, [])
  return (
    <div className="grid w-full max-w-xl justify-center gap-y-[0.5em] rounded-xl bg-neutral-950 p-[1em]" style={{ fontSize: `min(${fontSize}px, 4cqi)` }}>
      {boards[board].map(([place, time, gate], row) => (
        <div key={row} className="flex gap-[0.6em]">
          <SplitFlap {...props} text={row ? place : text || place} length={7} />
          <SplitFlap {...props} text={time} length={5} />
          <SplitFlap {...props} text={gate} length={3} textColor={props.textColor || '#fbbf24'} />
        </div>
      ))}
    </div>
  )
}
