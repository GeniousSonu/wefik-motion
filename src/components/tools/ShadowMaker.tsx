'use client'

import { useState } from 'react'
import { parseHex } from '@/lib/oklch'
import { layeredShadow } from '@/lib/tool-maths'
import { Bench, Colour, Output, quiet, Slider } from './ui'

const levels = { Card: [4, 12, 0.14], Menu: [5, 32, 0.22], Dialog: [6, 80, 0.35] } as const

export function ShadowMaker() {
  const [layers, setLayers] = useState(5)
  const [height, setHeight] = useState(48)
  const [strength, setStrength] = useState(0.3)
  const [angle, setAngle] = useState(0)
  const [softness, setSoftness] = useState(1.4)
  const [color, setColor] = useState('#1c1917')
  const shadow = layeredShadow({ layers, height, angle, softness, strength, color: parseHex(color) ? color : '#000000' })

  return (
    <Bench
      controls={
        <>
          <div role="group" aria-label="Presets" className="flex flex-wrap gap-1.5">
            {(Object.keys(levels) as (keyof typeof levels)[]).map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => {
                  setLayers(levels[name][0])
                  setHeight(levels[name][1])
                  setStrength(levels[name][2])
                }}
                className={quiet}
              >
                {name}
              </button>
            ))}
          </div>
          <Slider label="Height" value={height} min={2} max={160} unit="px" onChange={setHeight} />
          <Slider label="Strength" value={strength} min={0.02} max={1} step={0.01} onChange={setStrength} />
          <Slider label="Softness" value={softness} min={0.2} max={3} step={0.1} onChange={setSoftness} />
          <Slider label="Light angle" value={angle} min={-60} max={60} unit="°" onChange={setAngle} />
          <Slider label="Layers" value={layers} min={1} max={8} onChange={setLayers} />
          <Colour label="Colour" value={color} onChange={setColor} />
        </>
      }
    >
      <div className="grid min-h-96 place-items-center rounded-xl border border-border bg-[#eceae6]">
        <div role="img" aria-label="A white card with the shadow" className="h-40 w-[min(16rem,60%)] rounded-2xl bg-white" style={{ boxShadow: shadow }} />
      </div>
      <Output title="CSS" code={`box-shadow:\n    ${shadow};`} />
    </Bench>
  )
}
