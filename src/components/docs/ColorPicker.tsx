'use client'

import { useId, useState } from 'react'
import { hexToHsv, hsvToHex, parseHex, type Hsv } from '@/lib/color'
import { controlRow } from './control-row'

const swatches = ['#ffffff', '#cbd5e1', '#a3e635', '#22d3ee', '#818cf8', '#f472b6', '#fb923c', '#0a0a0a']
const arrows: Record<string, [number, number]> = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, 0.05], ArrowDown: [0, -0.05] }
const clamp = (value: number) => Math.min(1, Math.max(0, value))
const dot = 'pointer-events-none absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.5)]'

/** A row that opens a picker of our own: an area for saturation and brightness, hue, hex and presets. */
export function ColorPicker({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const panel = useId()
  const [open, setOpen] = useState(false)
  const [picked, setPicked] = useState<Hsv>(() => hexToHsv(value))
  const [draft, setDraft] = useState<string | null>(null)
  // Grey and black lose their hue in hex, so the last picked position wins while it still matches.
  const hsv = hsvToHex(picked) === value.toLowerCase() ? picked : hexToHsv(value)

  const choose = (next: Hsv) => {
    setPicked(next)
    setDraft(null)
    onChange(hsvToHex(next))
  }
  const press = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!(event.buttons & 1)) return
    const box = event.currentTarget.getBoundingClientRect()
    choose({ h: hsv.h, s: clamp((event.clientX - box.left) / box.width), v: 1 - clamp((event.clientY - box.top) / box.height) })
  }
  const pure = hsvToHex({ h: hsv.h, s: 1, v: 1 })

  return (
    <div className="space-y-2">
      <button
        type="button"
        data-control
        aria-expanded={open}
        aria-controls={panel}
        onClick={() => setOpen(!open)}
        className={`${controlRow} w-full cursor-pointer`}
      >
        <span>{label}</span>
        <span className="flex min-w-0 items-center gap-2">
          {/* A colour written out in full takes two small lines. */}
          <span className={`text-right font-mono font-medium ${value.length > 9 ? 'text-xs leading-4 break-all' : ''}`}>{value || 'none'}</span>
          <span className="size-6 shrink-0 rounded-md ring-1 ring-fg/20 ring-inset" style={{ background: value }} />
        </span>
      </button>
      {open && (
        <div id={panel} role="group" aria-label={`${label} picker`} className="space-y-3 rounded-lg bg-raised p-3">
          <div
            role="slider"
            tabIndex={0}
            aria-label="Saturation and brightness"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(hsv.s * 100)}
            aria-valuetext={`Saturation ${Math.round(hsv.s * 100)}%, brightness ${Math.round(hsv.v * 100)}%`}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture?.(event.pointerId)
              press(event)
            }}
            onPointerMove={press}
            onKeyDown={(event) => {
              const step = arrows[event.key]
              if (!step) return
              event.preventDefault()
              choose({ h: hsv.h, s: clamp(hsv.s + step[0]), v: clamp(hsv.v + step[1]) })
            }}
            className="relative h-36 cursor-crosshair touch-none rounded-md"
            style={{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent), ${pure}` }}
          >
            <span className={dot} style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: value }} />
          </div>
          <input
            type="range"
            aria-label="Hue"
            min={0}
            max={360}
            step={1}
            value={Math.round(hsv.h)}
            onChange={(event) => choose({ ...hsv, h: Number(event.target.value) })}
            className="hue-range"
          />
          <input
            type="text"
            aria-label="Hex color"
            spellCheck={false}
            value={draft ?? value}
            onChange={(event) => {
              const typed = event.target.value
              const hex = parseHex(typed)
              // Only a full code is applied, so typing is never overwritten halfway.
              if (hex && typed.replace('#', '').length === 6) {
                setPicked(hexToHsv(hex))
                onChange(hex)
              }
              setDraft(typed)
            }}
            onBlur={() => {
              const hex = draft === null ? null : parseHex(draft)
              if (hex) choose(hexToHsv(hex))
              else setDraft(null)
            }}
            className="h-9 w-full rounded-md bg-bg px-2.5 font-mono text-sm"
          />
          <div className="grid grid-cols-8 gap-1.5">
            {swatches.map((swatch) => (
              <button
                key={swatch}
                type="button"
                aria-label={swatch}
                aria-pressed={swatch === value}
                onClick={() => choose(hexToHsv(swatch))}
                className="aspect-square rounded-md ring-1 ring-fg/20 ring-inset aria-pressed:outline-2 aria-pressed:outline-offset-1 aria-pressed:outline-accent"
                style={{ background: swatch }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
