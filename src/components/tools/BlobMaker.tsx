'use client'

import { useState } from 'react'
import { parseHex } from '@/lib/oklch'
import { blob, blobPath, blobShape } from '@/lib/tool-maths'
import { action, Bench, Choice, Colour, Output, Slider, stage } from './ui'

export function BlobMaker() {
  const [seed, setSeed] = useState(7)
  const [points, setPoints] = useState(6)
  const [wildness, setWildness] = useState(0.35)
  const [color, setColor] = useState('#e4572e')
  const [fill, setFill] = useState<'Colour' | 'Photo'>('Colour')
  const shape = blob(seed, points, wildness)
  const path = blobPath(shape)
  const ink = parseHex(color) ? color : '#e4572e'

  return (
    <Bench
      controls={
        <>
          <Choice label="Show with" value={fill} options={['Colour', 'Photo']} onChange={setFill} />
          <Slider label="Points" value={points} min={3} max={14} onChange={setPoints} />
          <Slider label="Wildness" value={wildness} min={0} max={0.8} step={0.01} onChange={setWildness} />
          <Slider label="Seed" value={seed} min={1} max={999} onChange={setSeed} />
          <Colour label="Colour" value={color} onChange={setColor} />
          <button type="button" onClick={() => setSeed(1 + Math.floor(Math.random() * 999))} className={action}>
            Another shape
          </button>
        </>
      }
    >
      <div className={`${stage} p-6`}>
        <svg viewBox="0 0 100 100" role="img" aria-label="The blob" className="w-full max-w-sm">
          <clipPath id="blob-tool">
            <path d={path} />
          </clipPath>
          {fill === 'Colour' ? <path d={path} fill={ink} /> : <image href="/images/landscapes/golden-terraces.webp" width="100" height="100" preserveAspectRatio="xMidYMid slice" clipPath="url(#blob-tool)" />}
        </svg>
      </div>
      <Output title="SVG" code={`<svg viewBox="0 0 100 100" aria-hidden="true">\n  <path fill="${ink}" d="${path}" />\n</svg>`} />
      <Output title="CSS clip-path" code={`clip-path: ${blobShape(shape)};`} />
    </Bench>
  )
}
