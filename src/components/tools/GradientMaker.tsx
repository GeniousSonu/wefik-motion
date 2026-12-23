'use client'

import { useState } from 'react'
import { parseHex } from '@/lib/oklch'
import { Bench, Choice, Colour, Output, quiet, Slider, stage } from './ui'

const kinds = ['linear', 'radial', 'conic'] as const
const spaces = ['srgb', 'oklab', 'oklch'] as const
type Stop = { color: string; at: number }
const presets: Record<string, Stop[]> = {
  Dusk: [{ color: '#1e1b4b', at: 0 }, { color: '#be185d', at: 55 }, { color: '#fbbf24', at: 100 }],
  Reef: [{ color: '#0f766e', at: 0 }, { color: '#fde047', at: 100 }],
  Ice: [{ color: '#f0f9ff', at: 0 }, { color: '#38bdf8', at: 60 }, { color: '#1e3a8a', at: 100 }],
  Clay: [{ color: '#fef3c7', at: 0 }, { color: '#ea580c', at: 100 }],
}

function write(kind: (typeof kinds)[number], angle: number, stops: Stop[], space?: string) {
  const list = stops.map((stop) => `${parseHex(stop.color) ? stop.color : '#000000'} ${stop.at}%`).join(', ')
  const shape = { linear: `${angle}deg`, radial: 'circle at 50% 50%', conic: `from ${angle}deg` }[kind]
  return `${kind}-gradient(${shape}${space ? ` in ${space}` : ''}, ${list})`
}

export function GradientMaker() {
  const [kind, setKind] = useState<(typeof kinds)[number]>('linear')
  const [space, setSpace] = useState<(typeof spaces)[number]>('oklch')
  const [angle, setAngle] = useState(120)
  const [stops, setStops] = useState(presets.Dusk)
  const change = (index: number, next: Partial<Stop>) => setStops(stops.map((stop, at) => (at === index ? { ...stop, ...next } : stop)))
  const plain = write(kind, angle, stops)
  const full = write(kind, angle, stops, space)

  return (
    <Bench
      controls={
        <>
          <Choice label="Shape" value={kind} options={kinds} onChange={setKind} />
          <Choice label="Mix colours in" value={space} options={spaces} onChange={setSpace} />
          {kind !== 'radial' && <Slider label="Angle" value={angle} min={0} max={360} unit="°" onChange={setAngle} />}
          {stops.map((stop, index) => (
            <fieldset key={index} className="space-y-2 border-t border-border pt-3">
              <legend className="sr-only">Colour {index + 1}</legend>
              <Colour label={`Colour ${index + 1}`} value={stop.color} onChange={(color) => change(index, { color })} />
              <Slider label="Position" value={stop.at} min={0} max={100} unit="%" onChange={(at) => change(index, { at })} />
            </fieldset>
          ))}
          <div className="flex gap-2">
            <button type="button" disabled={stops.length >= 6} onClick={() => setStops([...stops, { color: '#ffffff', at: 100 }])} className={quiet}>
              Add colour
            </button>
            <button type="button" disabled={stops.length <= 2} onClick={() => setStops(stops.slice(0, -1))} className={quiet}>
              Remove last
            </button>
          </div>
        </>
      }
    >
      <div className={`${stage} min-h-80`} style={{ backgroundImage: full }} role="img" aria-label="The gradient" />
      <div className="flex items-center gap-3 text-xs text-muted">
        <span className="shrink-0">Plain sRGB, to compare</span>
        <span aria-hidden="true" className="h-6 grow rounded-md border border-border" style={{ backgroundImage: write('linear', 90, stops) }} />
      </div>
      <div role="group" aria-label="Presets" className="flex flex-wrap gap-1.5">
        {Object.keys(presets).map((name) => (
          <button key={name} type="button" onClick={() => setStops(presets[name])} className={quiet}>
            {name}
          </button>
        ))}
      </div>
      <Output title="CSS" code={space === 'srgb' ? `background-image: ${plain};` : `background-image: ${plain};\nbackground-image: ${full};`} />
    </Bench>
  )
}
