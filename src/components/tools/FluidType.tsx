'use client'

import { useState } from 'react'
import { fluid } from '@/lib/tool-maths'
import { Bench, Output, Slider } from './ui'

export function FluidType() {
  const [min, setMin] = useState(32)
  const [max, setMax] = useState(72)
  const [from, setFrom] = useState(360)
  const [to, setTo] = useState(1280)
  const [view, setView] = useState(800)
  const value = fluid(min, max, from, to)
  const share = to > from ? Math.min(Math.max((view - from) / (to - from), 0), 1) : 1
  const size = Math.round((min + (max - min) * share) * 10) / 10

  return (
    <Bench
      controls={
        <>
          <Slider label="Smallest size" value={min} min={10} max={120} unit="px" onChange={setMin} />
          <Slider label="Largest size" value={max} min={10} max={200} unit="px" onChange={setMax} />
          <Slider label="Smallest screen" value={from} min={280} max={900} step={10} unit="px" onChange={setFrom} />
          <Slider label="Largest screen" value={to} min={600} max={2560} step={10} unit="px" onChange={setTo} />
          {to <= from && <p className="text-sm text-red-700 dark:text-red-400">The largest screen has to be wider than the smallest.</p>}
          {max / min > 2.5 && <p className="text-sm text-muted">That is more than two and a half times. Check that the text still grows when the page is zoomed to 200%.</p>}
        </>
      }
    >
      <div className="space-y-6 overflow-hidden rounded-xl border border-border bg-code p-6">
        <Slider label="Try a screen width" value={view} min={280} max={2560} step={10} unit="px" onChange={setView} />
        <p className="min-h-40 leading-[1.1] font-medium tracking-tight break-words" style={{ fontSize: size }}>
          Words that fit the room
        </p>
        <p className="font-mono text-xs text-muted">{size}px here</p>
      </div>
      <Output title="CSS" code={`font-size: ${value};`} />
      <Output title="Tailwind" code={`text-[${value.replaceAll(' + ', '+').replaceAll(' - ', '-').replaceAll(', ', ',')}]`} />
    </Bench>
  )
}
