import type { Control } from '@/catalog/types'
import { ColorPicker } from './ColorPicker'
import { controlRow } from './control-row'
import { Icon } from './icons'

// The field is transparent: the row is what you see, and it shows the focus ring.
const bare = 'min-w-0 flex-1 bg-transparent text-right font-medium outline-none focus-visible:outline-none!'
const ticks = [10, 20, 30, 40, 50, 60, 70, 80, 90]

export function ControlField({ control, value, onChange }: { control: Control; value: unknown; onChange: (value: unknown) => void }) {
  if (control.type === 'range') return <RangeRow control={control} value={Number(value)} onChange={onChange} />
  if (control.type === 'color') return <ColorPicker label={control.label} value={String(value)} onChange={onChange} />

  return (
    <label data-control className={`${controlRow} cursor-pointer`}>
      <span className="shrink-0">{control.label}</span>
      {control.type === 'text' && <input type="text" className={bare} value={String(value)} onChange={(e) => onChange(e.target.value)} />}
      {control.type === 'boolean' && (
        <input
          type="checkbox"
          className="relative h-5 w-9 shrink-0 cursor-pointer appearance-none rounded-full bg-fg/15 transition-colors before:absolute before:top-0.5 before:left-0.5 before:size-4 before:rounded-full before:bg-bg before:transition-transform checked:bg-accent checked:before:translate-x-4"
          checked={Boolean(value)}
          onChange={(e) => onChange(e.target.checked)}
        />
      )}
      {control.type === 'select' && (
        <span className="flex min-w-0 flex-1 items-center gap-2">
          <select className={`${bare} cursor-pointer appearance-none`} value={String(value)} onChange={(e) => onChange(e.target.value)}>
            {control.options.map((option) => (
              <option key={option} className="bg-surface text-fg">
                {option}
              </option>
            ))}
          </select>
          <Icon name="chevron" className="pointer-events-none size-4 shrink-0 rotate-180 text-muted" />
        </span>
      )}
    </label>
  )
}

/** The whole row is the slider: the fill is the value, and an invisible native range takes the input. */
function RangeRow({ control, value, onChange }: { control: Extract<Control, { type: 'range' }>; value: number; onChange: (value: unknown) => void }) {
  const percent = ((value - control.min) / (control.max - control.min)) * 100
  const decimals = String(control.step).split('.')[1]?.length ?? 0

  return (
    <label data-control className={`group ${controlRow}`}>
      <span aria-hidden="true" data-fill className="absolute inset-y-0 left-0 bg-fg/10" style={{ width: `${percent}%` }} />
      <span aria-hidden="true" className="absolute inset-0 opacity-0 transition-opacity group-hover:opacity-100 group-has-[:focus-visible]:opacity-100">
        {ticks.map((tick) => (
          <span key={tick} className="absolute top-1/2 h-2 w-px -translate-y-1/2 bg-fg/20" style={{ left: `${tick}%` }} />
        ))}
        {/* Kept just inside the row at both ends. */}
        <span className="absolute top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-fg/70" style={{ left: `clamp(4px, ${percent}%, calc(100% - 6px))` }} />
      </span>
      <span className="relative">{control.label}</span>
      <span aria-hidden="true" className="relative font-mono font-medium">
        {value.toFixed(decimals)}
      </span>
      <input type="range" min={control.min} max={control.max} step={control.step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="bar-range" />
    </label>
  )
}
