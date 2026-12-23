'use client'

import { useState } from 'react'
import { contrast, palette, parseHex, type Oklch } from '@/lib/oklch'
import { Bench, Choice, Colour, Output, quiet } from './ui'

const write = ({ l, c, h }: Oklch) => `oklch(${(l * 100).toFixed(1)}% ${c.toFixed(3)} ${h.toFixed(1)})`

export function PaletteMaker() {
  const [color, setColor] = useState('#0891b2')
  const [name, setName] = useState('brand')
  const [format, setFormat] = useState<'oklch' | 'hex'>('oklch')
  const scale = palette(parseHex(color) ? color : '#0891b2')
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'brand'

  return (
    <Bench
      controls={
        <>
          <Colour label="Your colour" value={color} onChange={setColor} />
          <label className="flex items-center justify-between gap-3 text-sm">
            Name
            <input type="text" value={name} onChange={(event) => setName(event.target.value)} className="h-9 w-36 rounded-md border border-border bg-bg px-2 text-base md:text-sm" />
          </label>
          <Choice label="Write as" value={format} options={['oklch', 'hex']} onChange={setFormat} />
          <div role="group" aria-label="Try one" className="flex flex-wrap gap-1.5">
            {[['Clay', '#c2410c'], ['Moss', '#4d7c0f'], ['Ink', '#1e3a8a'], ['Rose', '#e11d48']].map(([label, hex]) => (
              <button key={label} type="button" onClick={() => setColor(hex)} className={quiet}>
                {label}
              </button>
            ))}
          </div>
        </>
      }
    >
      <ul aria-label="The scale" className="overflow-hidden rounded-xl border border-border">
        {scale.map(({ step, hex, own }) => {
          const ink = contrast('#ffffff', hex) > contrast('#000000', hex) ? '#ffffff' : '#000000'
          return (
            <li key={step} className="flex h-12 items-center gap-4 px-4 text-sm" style={{ background: hex, color: ink }}>
              <span className="w-10 font-medium">{step}</span>
              <code className="font-mono">{hex}</code>
              {own && <span>Yours</span>}
              <span className="ml-auto font-mono text-xs">{contrast(ink, hex).toFixed(1)}:1</span>
            </li>
          )
        })}
      </ul>
      <Output title="Tailwind CSS 4" code={`@theme {\n${scale.map(({ step, hex, oklch }) => `  --color-${slug}-${step}: ${format === 'hex' ? hex : write(oklch)};`).join('\n')}\n}`} />
    </Bench>
  )
}
