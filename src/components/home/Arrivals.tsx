'use client'

import { useRef, useState } from 'react'
import { useWasp } from '@/hooks/wefik/use-wasp'
import { animate, configure, type Playable } from '@/lib/wefik/wasp'
import { motion, type MotionName } from '@/lib/wefik/wasp-motion'
import { inView } from '@/lib/wefik/wasp-scroll'
import { Heading } from './Heading'

const names = Object.keys(motion) as MotionName[]
const button = 'rounded-3xl bg-raised px-4 py-2 text-sm font-medium transition-opacity hover:opacity-80 aria-pressed:bg-fg aria-pressed:text-bg'

/** The ten signature movements on ten tracks, so their characters can be told apart. */
export function Arrivals() {
  const running = useRef(new Map<MotionName, Playable>())
  const [slow, setSlow] = useState(false)
  const box = useRef<HTMLUListElement>(null)
  const run = (name: MotionName) => {
    const track = box.current!.querySelector<HTMLElement>(`[data-track="${name}"]`)!
    const tile = track.firstElementChild as HTMLElement
    running.current.get(name)?.revert()
    running.current.set(name, animate(tile, { x: [0, track.clientWidth - tile.offsetWidth] }, motion[name]))
  }
  const runAll = () => names.forEach(run)
  const root = useWasp<HTMLElement>(() => {
    const all = running.current
    inView(box.current!, runAll, { amount: 0.4 })
    return () => {
      all.forEach((each) => each.revert())
      configure({ speed: 1 })
    }
  })
  return (
    <section ref={root} aria-label="Signature movements" className="space-y-12 py-20">
      <Heading lead="Ten ways to arrive." tail="Pick one by feel.">
        Each is a curve and a length that belong together. Press a name to see it alone.
      </Heading>
      <ul ref={box} className="space-y-1.5 rounded-[1.25rem] border border-border bg-surface p-4 md:p-6">
        {names.map((name) => (
          <li key={name} className="flex items-center gap-3">
            <button type="button" onClick={() => run(name)} className="w-24 shrink-0 rounded-md px-2 py-2 text-left text-sm font-medium capitalize transition-colors hover:bg-raised">
              {name}
            </button>
            <span data-track={name} aria-hidden="true" className="flex h-7 grow items-center rounded-full bg-raised">
              <span className="h-7 w-12 rounded-full bg-accent" />
            </span>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2.5">
        <button type="button" onClick={runAll} className={button}>
          Play all
        </button>
        <button
          type="button"
          aria-pressed={slow}
          onClick={() => {
            configure({ speed: slow ? 1 : 0.25 })
            setSlow(!slow)
            runAll()
          }}
          className={button}
        >
          Slow motion
        </button>
      </div>
    </section>
  )
}
