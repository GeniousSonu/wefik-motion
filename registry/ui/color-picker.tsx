'use client'

import { useId, useState, useSyncExternalStore } from 'react'
import { cn } from '@/lib/utils'
import { gridColors, panelTheme, panelThemes, parseColor, spectrumAt, spectrumPosition, toHex, type Rgba } from '@/lib/wefik/color'

type Mode = 'grid' | 'spectrum' | 'slider'

export type ColorPickerProps = Omit<React.ComponentProps<'div'>, 'onChange' | 'defaultValue'> & {
  /** The colour, as "#rrggbb" or "#rrggbbaa". Give it to control the picker yourself. */
  value?: string
  /** The colour to start with when the picker looks after its own value. */
  defaultValue?: string
  /** Called with "#rrggbb", or "#rrggbbaa" once the colour is see-through. */
  onChange?: (value: string) => void
  /** Which view opens first. */
  mode?: Mode
  /** Offer an opacity slider. */
  alpha?: boolean
  /** Saved colours shown at the bottom. */
  swatches?: string[]
  /** The name at the top, and the name of the panel for screen readers. */
  title?: string
  /** Shows a close button when given. */
  onClose?: () => void
  /** The panel's colours: follow the page's theme, or stay light or dark. */
  theme?: 'auto' | 'light' | 'dark'
  /** Paints the panel any colour you like. Text and controls adjust to stay readable. Wins over theme. */
  surface?: string
}

type EyeDropperApi = new () => { open: () => Promise<{ sRGBHex: string }> }

const views: { id: Mode; label: string }[] = [
  { id: 'grid', label: 'Grid' },
  { id: 'spectrum', label: 'Spectrum' },
  { id: 'slider', label: 'Slider' },
]
const defaultSwatches = ['#111111', '#a78bfa', '#f472b6', '#5b21b6', '#ddd6fe', '#f59e0b', '#fb7185', '#ef4444', '#f97316']
const grid = gridColors().flat()
// With no theme chosen, the panel follows the page: the same colours as panelThemes, switched by Tailwind's dark variant.
const autoTheme = [
  '[--cp-bg:#ffffff] [--cp-fg:#171717] [--cp-muted:#525252] [--cp-field:#f5f5f5] [--cp-track:#f5f5f5] [--cp-raised:#ffffff] [--cp-line:#e5e5e5] [--cp-accent:#2563eb]',
  'dark:[--cp-bg:#262626] dark:[--cp-fg:#f5f5f5] dark:[--cp-muted:#bdbdbd] dark:[--cp-field:#171717] dark:[--cp-track:#404040] dark:[--cp-raised:#595959] dark:[--cp-line:#404040] dark:[--cp-accent:#60a5fa]',
].join(' ')
const columns = 12
const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500'
const field = 'h-8 rounded-md bg-(color:--cp-field) px-2 text-center text-sm font-medium tabular-nums'
const small = 'text-[10px] font-medium tracking-wider text-(color:--cp-muted) uppercase'
const checker = 'conic-gradient(#d4d4d4 25%, #ffffff 0 50%, #d4d4d4 0 75%, #ffffff 0) 0 0 / 10px 10px'
const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value))
const noop = () => () => {}

export function ColorPicker({ value, defaultValue = '#3b82f6', onChange, mode = 'grid', alpha = true, swatches = defaultSwatches, title = 'Colors', onClose, theme = 'auto', surface, className, style, ...props }: ColorPickerProps) {
  const id = useId()
  const [inner, setInner] = useState<Rgba>(() => parseColor(defaultValue) ?? { r: 0, g: 0, b: 0, a: 1 })
  const [view, setView] = useState<Mode>(mode)
  const [saved, setSaved] = useState(swatches)
  const canPick = useSyncExternalStore(noop, () => 'EyeDropper' in window, () => false)
  const color = (value !== undefined ? parseColor(value) : null) ?? inner
  const hex = toHex(color)
  const surfaceColor = surface ? parseColor(surface) : null
  const panel = surfaceColor ? panelTheme(surfaceColor) : theme === 'auto' ? null : { dark: theme === 'dark', vars: panelThemes[theme] as Record<string, string> }
  const solid = toHex({ ...color, a: 1 })

  const set = (next: Rgba) => {
    setInner(next)
    onChange?.(toHex(next))
  }
  // Pickers that choose a colour leave the opacity as it was.
  const setSolid = (next: Pick<Rgba, 'r' | 'g' | 'b'>) => set({ ...next, a: color.a })

  const pick = async () => {
    try {
      const { sRGBHex } = await new (window as unknown as { EyeDropper: EyeDropperApi }).EyeDropper().open()
      const picked = parseColor(sRGBHex)
      if (picked) setSolid(picked)
    } catch {
      // Closing the dropper without choosing is not an error.
    }
  }

  const moveTab = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    if (!step) return
    event.preventDefault()
    const next = (views.findIndex((item) => item.id === view) + step + views.length) % views.length
    setView(views[next].id)
    event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')[next].focus()
  }

  const save = () => {
    if (!saved.some((swatch) => parseColor(swatch) && toHex(parseColor(swatch)!) === hex)) setSaved([...saved, hex])
  }

  return (
    <div
      role="group"
      aria-labelledby={`${id}-title`}
      {...props}
      data-theme={panel ? (panel.dark ? 'dark' : 'light') : 'auto'}
      style={{ ...panel?.vars, ...style }}
      className={cn(!panel && autoTheme, 'w-72 space-y-4 rounded-2xl bg-(color:--cp-bg) p-4 text-sm text-(color:--cp-fg) shadow-xl ring-1 ring-(color:--cp-line)', className)}
    >
      <div className="flex h-7 items-center justify-between">
        {canPick ? (
          <button type="button" aria-label="Pick a color from the screen" onClick={pick} className={cn('grid size-7 place-items-center rounded-md text-(color:--cp-accent) hover:bg-(color:--cp-track)', focusRing)}>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 4l6 6-3 3-6-6zM11 7l-7 7v4h4l7-7" />
            </svg>
          </button>
        ) : (
          <span className="size-7" />
        )}
        <span id={`${id}-title`} className="font-semibold">
          {title}
        </span>
        {onClose ? (
          <button type="button" aria-label="Close" onClick={onClose} className={cn('grid size-7 place-items-center rounded-full text-(color:--cp-muted) hover:bg-(color:--cp-track)', focusRing)}>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        ) : (
          <span className="size-7" />
        )}
      </div>

      <div role="tablist" aria-label="Color mode" onKeyDown={moveTab} className="grid grid-cols-3 rounded-lg bg-(color:--cp-track) p-0.5">
        {views.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`${id}-tab-${item.id}`}
            aria-selected={item.id === view}
            aria-controls={`${id}-panel`}
            tabIndex={item.id === view ? 0 : -1}
            onClick={() => setView(item.id)}
            className={cn('rounded-md py-1 text-xs font-medium text-(color:--cp-muted) transition-colors', 'aria-selected:bg-(color:--cp-raised) aria-selected:text-(color:--cp-fg) aria-selected:shadow-sm', focusRing)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${view}`} className="space-y-4">
        {view === 'grid' && <GridView solid={solid} onPick={setSolid} />}
        {view === 'spectrum' && <SpectrumView color={color} solid={solid} onPick={setSolid} />}
        {view === 'slider' && <SliderView color={color} solid={solid} onSet={set} />}
      </div>

      {alpha && (
        <div className="space-y-1">
          <p className={small}>Opacity</p>
          <div className="flex items-center gap-3">
            <Track
              label="Opacity"
              value={Math.round(color.a * 100)}
              max={100}
              background={`linear-gradient(to right, rgb(${color.r} ${color.g} ${color.b} / 0), rgb(${color.r} ${color.g} ${color.b})), ${checker}`}
              onChange={(percent) => set({ ...color, a: percent / 100 })}
            />
            <NumberField label="Opacity percent" value={Math.round(color.a * 100)} max={100} suffix="%" onChange={(percent) => set({ ...color, a: percent / 100 })} />
          </div>
        </div>
      )}

      <div className="flex items-start gap-4 border-t border-(color:--cp-line) pt-4">
        <div role="img" aria-label={`Current color ${hex}`} className="size-14 shrink-0 rounded-lg ring-1 ring-(color:--cp-line)" style={{ background: `linear-gradient(${hex}, ${hex}), ${checker}` }} />
        <div role="group" aria-label="Saved colors" className="grid grow grid-cols-5 gap-x-2 gap-y-2">
          {saved.map((swatch) => {
            const parsed = parseColor(swatch)
            if (!parsed) return null
            return (
              <button
                key={swatch}
                type="button"
                aria-label={swatch}
                aria-pressed={toHex(parsed) === hex}
                onClick={() => set(parsed)}
                className={cn('size-6 rounded-full ring-1 ring-(color:--cp-line) aria-pressed:ring-2 aria-pressed:ring-offset-2 aria-pressed:ring-(color:--cp-fg) aria-pressed:ring-offset-(color:--cp-bg)', focusRing)}
                style={{ background: swatch }}
              />
            )
          })}
          <button type="button" aria-label="Save current color" onClick={save} className={cn('grid size-6 place-items-center rounded-full bg-(color:--cp-track) text-(color:--cp-muted) hover:bg-(color:--cp-line)', focusRing)}>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}

function GridView({ solid, onPick }: { solid: string; onPick: (color: Rgba) => void }) {
  const selected = grid.indexOf(solid)

  const move = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const from = Number((event.target as HTMLElement).dataset.index)
    const row = Math.floor(from / columns)
    const jumps: Record<string, number> = { ArrowRight: from + 1, ArrowLeft: from - 1, ArrowDown: from + columns, ArrowUp: from - columns, Home: row * columns, End: row * columns + columns - 1 }
    if (Number.isNaN(from) || !(event.key in jumps)) return
    event.preventDefault()
    event.currentTarget.querySelector<HTMLElement>(`[data-index="${clamp(jumps[event.key], 0, grid.length - 1)}"]`)?.focus()
  }

  return (
    <div role="group" aria-label="Color grid" onKeyDown={move} className="grid grid-cols-12 overflow-hidden rounded-md">
      {grid.map((swatch, index) => (
        <button
          key={index}
          type="button"
          data-index={index}
          aria-label={swatch}
          aria-pressed={index === selected}
          tabIndex={index === (selected >= 0 ? selected : 0) ? 0 : -1}
          onClick={() => onPick(parseColor(swatch)!)}
          className="aspect-square focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white aria-pressed:z-10 aria-pressed:outline-2 aria-pressed:-outline-offset-2 aria-pressed:outline-white aria-pressed:ring-1 aria-pressed:ring-black/60 aria-pressed:ring-inset"
          style={{ background: swatch }}
        />
      ))}
    </div>
  )
}

const spectrumKeys: Record<string, [number, number]> = { ArrowRight: [0.02, 0], ArrowLeft: [-0.02, 0], ArrowDown: [0, 5 / 360], ArrowUp: [0, -5 / 360] }

function SpectrumView({ color, solid, onPick }: { color: Rgba; solid: string; onPick: (color: Rgba) => void }) {
  const [spot, setSpot] = useState<{ x: number; y: number } | null>(null)
  // Pale and dark colours lose their hue in hex, so the spot the person chose wins while it still matches.
  const place = spot && toHex(spectrumAt(spot.x, spot.y)) === solid ? spot : spectrumPosition(color)

  const choose = (x: number, y: number) => {
    const next = { x: clamp(x), y: clamp(y) }
    setSpot(next)
    onPick(spectrumAt(next.x, next.y))
  }
  const press = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!(event.buttons & 1)) return
    const box = event.currentTarget.getBoundingClientRect()
    choose((event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height)
  }

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label="Color spectrum"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(place.x * 100)}
      aria-valuetext={`Hue ${Math.round(place.y * 360)}°, lightness ${Math.round((1 - place.x) * 100)}%`}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture?.(event.pointerId)
        press(event)
      }}
      onPointerMove={press}
      onKeyDown={(event) => {
        const step = spectrumKeys[event.key]
        if (!step) return
        event.preventDefault()
        const speed = event.shiftKey ? 5 : 1
        choose(place.x + step[0] * speed, place.y + step[1] * speed)
      }}
      className={cn('relative h-52 w-full cursor-crosshair touch-none rounded-md', focusRing)}
      style={{
        background:
          'linear-gradient(to right, #fff 0%, rgb(255 255 255 / 0) 50%, rgb(0 0 0 / 0) 50%, #000 100%), linear-gradient(to bottom, #f00, #ff0 16.67%, #0f0 33.33%, #0ff 50%, #00f 66.67%, #f0f 83.33%, #f00)',
      }}
    >
      <span className="pointer-events-none absolute size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_0_0_1px_rgb(0_0_0/0.4)]" style={{ left: `${place.x * 100}%`, top: `${place.y * 100}%`, background: solid }} />
    </div>
  )
}

function SliderView({ color, solid, onSet }: { color: Rgba; solid: string; onSet: (color: Rgba) => void }) {
  const [draft, setDraft] = useState<string | null>(null)
  const channels = [
    { key: 'r', label: 'Red', end: `rgb(255 ${color.g} ${color.b})`, start: `rgb(0 ${color.g} ${color.b})` },
    { key: 'g', label: 'Green', end: `rgb(${color.r} 255 ${color.b})`, start: `rgb(${color.r} 0 ${color.b})` },
    { key: 'b', label: 'Blue', end: `rgb(${color.r} ${color.g} 255)`, start: `rgb(${color.r} ${color.g} 0)` },
  ] as const

  const commit = () => {
    const parsed = draft === null ? null : parseColor(draft)
    if (parsed) onSet(draft!.replace('#', '').length > 6 ? parsed : { ...parsed, a: color.a })
    setDraft(null)
  }

  return (
    <div className="space-y-3">
      {channels.map((channel) => (
        <div key={channel.key} className="space-y-1">
          <p className={small}>{channel.label}</p>
          <div className="flex items-center gap-3">
            <Track label={channel.label} value={color[channel.key]} max={255} background={`linear-gradient(to right, ${channel.start}, ${channel.end})`} onChange={(next) => onSet({ ...color, [channel.key]: next })} />
            <NumberField label={`${channel.label} value`} value={color[channel.key]} max={255} onChange={(next) => onSet({ ...color, [channel.key]: next })} />
          </div>
        </div>
      ))}
      <label className="flex items-center justify-between gap-3">
        <span className="text-xs text-(color:--cp-accent)">Hex #</span>
        <input
          type="text"
          aria-label="Hex color"
          spellCheck={false}
          value={draft ?? solid.slice(1)}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => event.key === 'Enter' && commit()}
          className={cn(field, 'w-24 font-mono uppercase', focusRing)}
        />
      </label>
    </div>
  )
}

const trackKeys: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }
const thumb = 24

/** A bar with a round handle. The handle stays inside the bar at both ends. */
function Track({ label, value, max, background, onChange }: { label: string; value: number; max: number; background: string; onChange: (value: number) => void }) {
  const press = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!(event.buttons & 1)) return
    const box = event.currentTarget.getBoundingClientRect()
    onChange(Math.round(clamp((event.clientX - box.left - thumb / 2) / (box.width - thumb)) * max))
  }

  return (
    <div
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture?.(event.pointerId)
        press(event)
      }}
      onPointerMove={press}
      className="relative h-6 grow touch-none rounded-full ring-1 ring-(color:--cp-line)"
      style={{ background }}
    >
      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        onKeyDown={(event) => {
          const jump = event.key === 'Home' ? 0 - value : event.key === 'End' ? max - value : (trackKeys[event.key] ?? 0) * (event.shiftKey && Math.abs(trackKeys[event.key] ?? 0) === 1 ? 10 : 1)
          if (!jump && event.key !== 'Home' && event.key !== 'End') return
          event.preventDefault()
          onChange(clamp(value + jump, 0, max))
        }}
        className={cn('absolute top-0 size-6 cursor-grab rounded-full border-[3px] border-neutral-900 bg-white shadow dark:border-neutral-900', focusRing)}
        style={{ left: `calc(${(value / max) * 100}% - ${(value / max) * thumb}px)` }}
      />
    </div>
  )
}

/** A number box that takes a whole number on Enter or when it loses focus, kept inside 0 to max. */
function NumberField({ label, value, max, suffix, onChange }: { label: string; value: number; max: number; suffix?: string; onChange: (value: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null)
  const commit = () => {
    const typed = Number.parseInt(draft ?? '', 10)
    if (!Number.isNaN(typed)) onChange(clamp(typed, 0, max))
    setDraft(null)
  }

  return (
    <span className="relative shrink-0">
      <input
        type="text"
        inputMode="numeric"
        aria-label={label}
        value={draft ?? String(value)}
        onChange={(event) => setDraft(event.target.value.replace(/[^\d]/g, ''))}
        onBlur={commit}
        onKeyDown={(event) => event.key === 'Enter' && commit()}
        className={cn(field, 'w-14', suffix && 'pr-[1.3rem] text-right', focusRing)}
      />
      {suffix && <span aria-hidden="true" className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-xs text-(color:--cp-muted)">{suffix}</span>}
    </span>
  )
}
