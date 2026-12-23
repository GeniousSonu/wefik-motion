'use client'

import { useId } from 'react'
import { CopyButton } from '@/components/docs/CopyButton'
import { segmentedItem, segmentedList } from '@/components/docs/segmented-styles'
import { parseHex } from '@/lib/oklch'

/** Settings on one side, the result on the other; stacked on a phone, with the result first. */
export function Bench({ controls, children }: { controls: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="min-w-0 space-y-4">{children}</div>
      <form aria-label="Settings" onSubmit={(event) => event.preventDefault()} className="space-y-4 self-start rounded-xl border border-border bg-surface p-4">
        {controls}
      </form>
    </div>
  )
}

export function Slider({ label, value, min, max, step = 1, unit = '', onChange }: { label: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (value: number) => void }) {
  const id = useId()
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id} className="font-mono text-xs text-muted">
          {value}
          {unit}
        </output>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} className="mt-1 h-6 w-full cursor-pointer" />
    </div>
  )
}

export function Colour({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const id = useId()
  const whole = parseHex(value)
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <label htmlFor={id}>{label}</label>
      <span className="flex items-center gap-2">
        <input
          id={id}
          type="text"
          spellCheck={false}
          autoComplete="off"
          value={value}
          aria-invalid={!whole}
          onChange={(event) => onChange(event.target.value)}
          className="h-9 w-24 rounded-md border border-border bg-bg px-2 font-mono text-base aria-invalid:border-red-500 md:text-sm"
        />
        <input
          type="color"
          aria-label={`${label}, picker`}
          value={whole ? `#${whole.map((part) => Math.round(part * 255).toString(16).padStart(2, '0')).join('')}` : '#000000'}
          onChange={(event) => onChange(event.target.value)}
          className="size-9 cursor-pointer rounded-md border border-border bg-bg p-1"
        />
      </span>
    </div>
  )
}

export function Choice<Option extends string>({ label, value, options, onChange }: { label: string; value: Option; options: readonly Option[]; onChange: (value: Option) => void }) {
  return (
    <div className="space-y-1.5 text-sm">
      <span aria-hidden="true">{label}</span>
      <div role="group" aria-label={label} className={`${segmentedList} flex! flex-wrap`}>
        {options.map((option) => (
          <button key={option} type="button" aria-pressed={option === value} onClick={() => onChange(option)} className={`${segmentedItem} grow`}>
            {option}
          </button>
        ))}
      </div>
    </div>
  )
}

/** Something to paste. */
export function Output({ title, code }: { title: string; code: string }) {
  return (
    <figure className="overflow-hidden rounded-md border border-border bg-code shadow-sm">
      <figcaption className="flex items-center justify-between gap-3 border-b border-border bg-surface py-1.5 pr-2 pl-4 font-mono text-xs text-muted">
        {title}
        <CopyButton text={code} label={`Copy ${title}`} />
      </figcaption>
      <pre tabIndex={0} className="max-h-72 overflow-auto p-4 font-mono text-sm leading-6 break-words whitespace-pre-wrap">
        {code}
      </pre>
    </figure>
  )
}

export const stage = 'grid min-h-64 place-items-center overflow-hidden rounded-xl border border-border bg-code'
export const action = 'h-9 rounded-lg bg-fg px-4 text-sm font-medium text-bg transition-opacity hover:opacity-85'
export const quiet = 'h-9 rounded-lg border border-border px-3 text-sm text-muted transition-colors hover:border-muted hover:text-fg disabled:opacity-40'
