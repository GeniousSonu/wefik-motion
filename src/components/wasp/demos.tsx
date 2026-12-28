'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { pageTransition, useWasp } from '@/hooks/wefik/use-wasp'
import { animate, eases, enter, entrances, stagger, timeline, type EaseName, type Playable, type EntranceName } from '@/lib/wefik/wasp'
import type { PageLook } from '@/lib/wefik/wasp-page'
import { onScroll, smoothScroll } from '@/lib/wefik/wasp-scroll'
import { splitText } from '@/lib/wefik/wasp-text'

const button = 'h-9 rounded-lg border border-border bg-surface px-3 text-sm transition-colors hover:border-muted aria-pressed:border-fg aria-pressed:bg-fg aria-pressed:text-bg'
const frame = 'relative overflow-hidden rounded-xl border border-border bg-code'

const shownEases: EaseName[] = ['linear', 'sting', 'strike', 'inOut', 'outBack', 'outElastic', 'outBounce']

/** The same trip, seven ways. */
export function EaseDemo() {
  const root = useRef<HTMLDivElement>(null)
  const race = useRef<Playable[]>([])
  const run = () => {
    race.current.forEach((motion) => motion.revert())
    race.current = shownEases.map((name) => animate(root.current!.querySelector(`[data-ease="${name}"]`), { left: ['0%', '100%'], x: ['0%', '-100%'] }, { duration: 1.4, ease: eases[name] }))
  }
  const stage = useWasp<HTMLDivElement>((element) => {
    onScroll({ trigger: element, start: 'top 80%', once: true, onEnter: run })
    return () => race.current.forEach((motion) => motion.revert())
  })
  return (
    <div ref={stage} className={`${frame} p-5 md:p-8`}>
      <div ref={root} className="space-y-2.5">
        {shownEases.map((name) => (
          <div key={name} className="flex items-center gap-4">
            <span className="w-24 shrink-0 font-mono text-xs text-muted">{name}</span>
            <div className="relative h-6 grow rounded-full bg-raised">
              <span data-ease={name} className="absolute top-0 left-0 size-6 rounded-full bg-accent" />
            </div>
          </div>
        ))}
      </div>
      <button type="button" onClick={run} className={`${button} mt-6`}>
        Race them again
      </button>
    </div>
  )
}

/** A box that scrolls by itself, with a picture tied to its scrollbar. */
export function ScrollDemo() {
  const [smooth, setSmooth] = useState(true)
  const root = useWasp<HTMLDivElement>(
    (box) => {
      if (smooth) smoothScroll({ scroller: box, lerp: 0.09 })
      onScroll({
        trigger: '.track',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.4,
        animation: timeline({ autoplay: false, defaults: { duration: 1, ease: 'inOutSine' } })
          .to('.sheet', { rotate: (index) => [0, (index - 1) * 11], x: (index) => ['0%', `${(index - 1) * 62}%`] })
          .to('.sheet', { rotate: 0, y: (index) => ['0%', `${Math.abs(index - 1) * 8}%`], scale: [1, 0.86] })
          .to('.meter', { scaleX: [0, 1] }, { duration: 2, ease: 'linear', at: 0 }),
      })
    },
    [smooth],
  )
  return (
    <div className="space-y-3">
      <div ref={root} role="region" aria-label="Scroll demo" tabIndex={0} className={`${frame} h-80 overflow-y-auto`}>
        <div className="track relative h-[70rem]">
          <div className="sticky top-0 grid h-80 place-items-center overflow-hidden">
            <div className="grid *:[grid-area:1/1]" aria-hidden="true">
              {['misty-chapel', 'golden-terraces', 'storm-valley'].map((name, index) => (
                <span key={name} className="sheet block h-44 w-32 rounded-lg border-4 border-white bg-cover bg-center shadow-xl sm:h-52 sm:w-40" style={{ backgroundImage: `url(/images/landscapes/${name}.webp)`, zIndex: index === 1 ? 1 : 0 }} />
              ))}
            </div>
            <span aria-hidden="true" className="meter absolute inset-x-0 bottom-0 h-1 origin-left bg-accent" />
          </div>
        </div>
      </div>
      <button type="button" aria-pressed={smooth} onClick={() => setSmooth(!smooth)} className={button}>
        Smooth wheel: {smooth ? 'on' : 'off'}
      </button>
    </div>
  )
}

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

/** Delays spread from any point of a grid. */
export function StaggerDemo() {
  const [from, setFrom] = useState<'start' | 'center' | 'edges' | 'end' | 'random'>('center')
  const cells = useMemo(() => Array.from({ length: 40 }), [])
  const root = useWasp<HTMLDivElement>(() => {
    animate('i', { scale: [0.35, 1], rotate: [45, 0], opacity: [0.2, 1] }, { duration: 0.8, ease: 'inOut', repeat: Infinity, yoyo: true, stagger: stagger(0.07, { from, columns: 10 }) })
  }, [from])
  return (
    <div className={`${frame} p-5 md:p-8`}>
      <div ref={root} aria-hidden="true" className="mx-auto grid max-w-md grid-cols-10 gap-2">
        {cells.map((_, index) => (
          <i key={index} className="aspect-square rounded-[22%] bg-accent" />
        ))}
      </div>
      <div role="group" aria-label="Start from" className="mt-6 flex flex-wrap gap-1.5">
        {(['start', 'center', 'edges', 'end', 'random'] as const).map((option) => (
          <button key={option} type="button" aria-pressed={from === option} onClick={() => setFrom(option)} className={button}>
            {option}
          </button>
        ))}
      </div>
    </div>
  )
}
