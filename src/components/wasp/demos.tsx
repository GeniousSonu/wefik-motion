'use client'

import { useEffect, useState } from 'react'
import { pageTransition, useWasp } from '@/hooks/wefik/use-wasp'
import { animate, enter, entrances, type EntranceName } from '@/lib/wefik/wasp'
import type { PageLook } from '@/lib/wefik/wasp-page'
import { splitText } from '@/lib/wefik/wasp-text'

const button = 'h-9 rounded-lg border border-border bg-surface px-3 text-sm transition-colors hover:border-muted aria-pressed:border-fg aria-pressed:bg-fg aria-pressed:text-bg'
const frame = 'relative overflow-hidden rounded-xl border border-border bg-code'

/** Every entrance, on the same three cards. */
export function PresetDemo() {
  const [preset, setPreset] = useState<EntranceName>('rise')
  const [run, setRun] = useState(0)
  const root = useWasp<HTMLDivElement>(() => void enter('.card', preset, { stagger: 0.09, duration: 0.9 }), [preset, run])
  return (
    <div className={`${frame} p-5 md:p-8`}>
      <div ref={root} className="grid h-40 grid-cols-3 gap-3" aria-hidden="true">
        {[0, 1, 2].map((index) => (
          <div key={index} className="card flex flex-col justify-end gap-2 rounded-xl border border-border bg-raised p-4">
            <span className="h-2 w-3/4 rounded-full bg-fg/60" />
            <span className="h-2 w-1/2 rounded-full bg-fg/25" />
          </div>
        ))}
      </div>
      <div role="group" aria-label="Preset" className="mt-6 flex flex-wrap gap-1.5">
        {(Object.keys(entrances) as EntranceName[]).map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={preset === name}
            onClick={() => {
              setPreset(name)
              setRun((current) => current + 1)
            }}
            className={button}
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  )
}

const lines = ['Letters, words or lines', 'Each one an element you can move', 'Read aloud as one sentence']

export function TextDemo() {
  const [at, setAt] = useState(0)
  // The heading is made again for each line: split text belongs to WASP until it is put back.
  return (
    <div className={`${frame} p-5 md:p-8`}>
      <SplitLine key={at} text={lines[at % lines.length]} by={at % 3 === 0 ? 'chars' : 'words'} />
      <button type="button" onClick={() => setAt((current) => current + 1)} className={`${button} mt-6`}>
        Next line
      </button>
    </div>
  )
}

function SplitLine({ text, by }: { text: string; by: 'chars' | 'words' }) {
  const root = useWasp<HTMLDivElement>(() => {
    const split = splitText('p', { chars: by === 'chars', mask: true })
    animate(split[by], { y: ['105%', '0%'], rotate: [6, 0] }, { duration: 1, stagger: by === 'chars' ? 0.02 : 0.07 })
  })
  return (
    <div ref={root} className="flex min-h-32 items-center">
      <p className="text-3xl leading-tight font-medium tracking-tight text-balance md:text-5xl">{text}</p>
    </div>
  )
}

const looks: PageLook[] = ['fade', 'slide', 'lift', 'zoom', 'wipe', 'iris', 'diagonal', 'shutter']
const views = [
  { name: 'Morning', picture: 'rolling-meadows' },
  { name: 'Evening', picture: 'heather-mist' },
]

/** The whole page changes, as it would between two routes. */
export function PageDemo() {
  const [view, setView] = useState(0)
  const [supported, setSupported] = useState(true)
  useEffect(() => {
    queueMicrotask(() => setSupported('startViewTransition' in document))
  }, [])
  const shown = views[view]
  return (
    <div className={`${frame} p-5 md:p-8`}>
      <div className="grid h-40 place-items-end rounded-xl bg-cover bg-center p-4" style={{ backgroundImage: `url(/images/landscapes/${shown.picture}.webp)` }}>
        <span className="rounded-md bg-black/70 px-2.5 py-1 text-sm font-medium text-white">{shown.name}</span>
      </div>
      <div role="group" aria-label="Transition" className="mt-6 flex flex-wrap gap-1.5">
        {looks.map((look) => (
          <button
            key={look}
            type="button"
            onClick={(event) => {
              const box = event.currentTarget.getBoundingClientRect()
              void pageTransition(() => setView((current) => 1 - current), { look, from: { x: box.left + box.width / 2, y: box.top + box.height / 2 } })
            }}
            className={button}
          >
            {look}
          </button>
        ))}
      </div>
      {!supported && <p className="mt-4 text-sm text-muted">This browser has no View Transitions yet, so the picture simply changes. That is also what your visitors would get.</p>}
    </div>
  )
}
