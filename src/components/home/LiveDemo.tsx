'use client'

import { useMemo, useRef, useState } from 'react'
import { demos } from '@/catalog/demos'
import type { ComponentMeta } from '@/catalog/types'
import { ControlField } from '@/components/docs/ControlField'
import { PreviewBoundary } from '@/components/docs/PreviewBoundary'
import { useNearOnce } from '@/hooks/wefik/use-on-screen'
import { Desk } from './figures/Desk'
import { Heading } from './Heading'

type Item = Pick<ComponentMeta, 'name' | 'title' | 'controls'>

// The three settings on the desk, in fader order.
const fadersOf = (item: Item) =>
  ['speed', 'distortion', 'plate'].map((prop) => {
    const control = item.controls.find((entry) => entry.prop === prop)!
    if (control.type !== 'range') throw new Error(`${prop} is not a slider`)
    return control
  })

const tints = [
  ['Chrome', '#c9d1d9'],
  ['Gold', '#e9c46a'],
  ['Rose', '#f4a6b7'],
  ['Sky', '#93c5fd'],
  ['Lime', '#a3e635'],
]

/** One real component, changed by the desk beside it or by the same controls its own page has. */
export function LiveDemo({ item }: { item: Item }) {
  const faders = useMemo(() => fadersOf(item), [item])
  const stage = useRef<HTMLDivElement>(null)
  const visible = useNearOnce(stage)
  const [values, setValues] = useState<Record<string, unknown>>(() => Object.fromEntries(item.controls.map((control) => [control.prop, control.default])))
  const Demo = demos[item.name]
  const levels = useMemo(() => faders.map((f) => ((values[f.prop] as number) - f.min) / (f.max - f.min)), [faders, values])
  const setLevel = (channel: number, level: number) => {
    const f = faders[channel]
    const value = Number((f.min + Math.round((level * (f.max - f.min)) / f.step!) * f.step!).toFixed(2))
    setValues((current) => (current[f.prop] === value ? current : { ...current, [f.prop]: value }))
  }

  const set = (prop: string, value: unknown) => setValues((current) => ({ ...current, [prop]: value }))
  const choice = (on: boolean) => `min-h-8 rounded-full px-2.5 transition-colors ${on ? 'bg-raised text-fg' : 'text-muted hover:text-fg'}`

  return (
    <section aria-label="Playground" className="space-y-12 py-20">
      <Heading lead="Tune it here," tail="ship it as it looks.">
        This is the real {item.title}. Move a fader or pick a colour and watch it change.
      </Heading>
      <div className="dark reveal relative overflow-hidden rounded-[1.25rem] border border-border bg-code text-fg">
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_0%,rgb(12_74_110/0.6),transparent_55%),radial-gradient(ellipse_at_90%_100%,rgb(6_78_59/0.5),transparent_55%)]" />
        <div className="relative grid items-center lg:grid-cols-2">
          <div ref={stage} className="grid min-h-80 min-w-0 place-items-center p-8">
            <div role="group" aria-label="Live component" data-preview className="preview-stage min-h-14 min-w-44 rounded-full">
              {visible && (
                <PreviewBoundary>
                  <Demo {...values} />
                </PreviewBoundary>
              )}
            </div>
          </div>
          <Desk levels={levels} onLevel={setLevel} className="min-w-0 p-4" />
        </div>
        <div role="toolbar" aria-label="Quick settings" className="relative mx-auto mb-4 flex w-fit max-w-[calc(100%-2rem)] flex-wrap items-center justify-center gap-x-5 gap-y-2 rounded-3xl border border-border bg-surface/90 px-4 py-2 text-xs backdrop-blur">
          <div className="flex items-center gap-1.5">
            <span className="mr-1 text-muted">Tint</span>
            {tints.map(([name, hex]) => (
              <button key={name} type="button" aria-label={`Tint ${name}`} aria-pressed={values.tint === hex} onClick={() => set('tint', hex)} className="grid size-8 place-items-center rounded-full border-2 border-transparent transition-colors hover:border-fg/40 aria-pressed:border-fg" >
                <span aria-hidden="true" className="size-5 rounded-full" style={{ background: hex }} />
              </button>
            ))}
          </div>
          {(['size', 'shape'] as const).map((prop) => {
            const control = item.controls.find((entry) => entry.prop === prop)!
            return (
              <div key={prop} className="flex items-center gap-0.5">
                <span className="mr-1 text-muted">{control.label}</span>
                {control.type === 'select' &&
                  control.options.map((option) => (
                    <button key={option} type="button" aria-pressed={values[prop] === option} onClick={() => set(prop, option)} className={choice(values[prop] === option)}>
                      {option}
                    </button>
                  ))}
              </div>
            )
          })}
        </div>
      </div>
      <details className="rounded-[1.25rem] border border-border bg-surface">
        <summary className="cursor-pointer px-4 py-3 text-sm font-medium">All settings</summary>
        <form aria-label="Playground controls" onSubmit={(event) => event.preventDefault()} className="grid gap-2 p-2 sm:grid-cols-2">
          {item.controls.map((control) => (
            <ControlField key={control.prop} control={control} value={values[control.prop]} onChange={(value) => set(control.prop, value)} />
          ))}
        </form>
      </details>
    </section>
  )
}
