'use client'

import { useRef, useState } from 'react'
import { demos } from '@/catalog/demos'
import { catalog } from '@/catalog/index'
import { ControlField } from '@/components/docs/ControlField'
import { PreviewBoundary } from '@/components/docs/PreviewBoundary'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { SectionHead } from './SectionHead'

const item = catalog.find((entry) => entry.name === 'liquid-metal-button')!

/** One component in a big frame, next to the same controls the component pages have. */
export function LiveDemo() {
  const stage = useRef<HTMLDivElement>(null)
  const visible = useOnScreen(stage)
  const [values, setValues] = useState<Record<string, unknown>>(() => Object.fromEntries(item.controls.map((control) => [control.prop, control.default])))
  const Demo = demos[item.name]

  return (
    <section aria-label="Playground" className="space-y-10 py-20">
      <SectionHead eyebrow="Playground" lead="Tune it" tail="right here.">
        This is the real {item.title}. Change its settings and watch it respond, the way you will on every component page.
      </SectionHead>
      <div className="reveal rounded-[2rem] border border-border bg-surface p-2 shadow-[0_0_80px_-30px_var(--glow)]">
        <div className="grid gap-2 lg:grid-cols-[1fr_20rem]">
          <div ref={stage} className="stage-glow grid min-h-96 place-items-center overflow-hidden rounded-3xl border border-border bg-code p-8">
            <div role="group" aria-label="Live component">
              {visible && (
                <PreviewBoundary>
                  <Demo {...values} />
                </PreviewBoundary>
              )}
            </div>
          </div>
          <form aria-label="Playground controls" onSubmit={(event) => event.preventDefault()} className="space-y-2 p-2">
            {item.controls.map((control) => (
              <ControlField key={control.prop} control={control} value={values[control.prop]} onChange={(value) => setValues((current) => ({ ...current, [control.prop]: value }))} />
            ))}
          </form>
        </div>
      </div>
    </section>
  )
}
