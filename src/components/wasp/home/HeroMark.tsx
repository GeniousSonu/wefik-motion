'use client'

import { useRef } from 'react'
import { useWasp } from '@/hooks/wefik/use-wasp'
import { prefersReducedMotion, timeline, type Playable } from '@/lib/wefik/wasp'
import { WaspMark } from '../brand/Mark'
import { mark } from '../brand/paths'

const FOLD = 0.45
const shown = mark.beats.map(([opacity]) => opacity)

/** The mark, as a timeline of one wingbeat: the wings fold in, then open along the default curve and leave their frames behind. */
export function HeroMark() {
  const line = useRef<Playable>(null)
  const range = useRef<HTMLInputElement>(null)
  const root = useWasp<HTMLDivElement>(() => {
    const beat = timeline({
      autoplay: false,
      onUpdate: (progress) => {
        if (range.current) range.current.value = String(progress)
      },
    })
      .to('[data-blade]', { rotate: [0, 36] }, { at: 0, duration: FOLD, ease: 'inOut' })
      .to('[data-beat]', { opacity: (index) => [shown[index % shown.length], 0] }, { at: 0, duration: 0.2, ease: 'out' })
      .to('[data-head]', { y: [0, -7] }, { at: 0, duration: FOLD, ease: 'inOut' })
      .to('[data-band]', { y: (index) => [0, -3 * index] }, { at: 0, duration: FOLD, ease: 'inOut' })
      .to('[data-blade]', { rotate: [36, 0] }, { at: FOLD, duration: 1.1, ease: 'sting' })
      .to('[data-head]', { y: [-7, 0] }, { at: FOLD, duration: 0.8, ease: 'sting' })
      .to('[data-band]', { y: (index) => [-3 * index, 0] }, { at: FOLD, duration: 0.9, ease: 'strike', stagger: 0.03 })
    // A frame of the wingbeat stays behind once the wing has passed it.
    for (const side of ['l', 'r']) beat.to(`[data-side="${side}"] [data-beat]`, { opacity: (index) => [0, shown[index]] }, { at: FOLD + 0.03, duration: 0.5, ease: 'out', stagger: 0.05 })
    line.current = beat
    if (prefersReducedMotion()) return void beat.progress(1)
    const first = setTimeout(() => beat.play(), 500)
    return () => clearTimeout(first)
  })

  return (
    <div ref={root} className="mx-auto w-full max-w-md lg:max-w-none">
      <button type="button" onClick={() => line.current?.restart()} aria-label="Beat the wings" className="block w-full cursor-pointer rounded-3xl">
        <WaspMark className="mx-auto block w-full max-w-60 overflow-visible sm:max-w-80 lg:max-w-[34rem]" />
      </button>
      <div className="mx-auto mt-2 block max-w-sm text-center text-balance text-sm text-muted">
        <p id="wingbeat">The logo is a WASP timeline. Drag through one wingbeat.</p>
        <input ref={range} type="range" min={0} max={1} step={0.001} defaultValue={1} onChange={(event) => void line.current?.pause().progress(Number(event.target.value))} aria-label="Wingbeat" aria-describedby="wingbeat" className="mt-1 h-8 w-full cursor-pointer" />
      </div>
    </div>
  )
}
