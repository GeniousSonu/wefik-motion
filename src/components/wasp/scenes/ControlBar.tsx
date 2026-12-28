'use client'

import { useEffect, useRef, useState } from 'react'
import { Icon } from '@/components/docs/icons'
import { segmentedItem, segmentedList } from '@/components/docs/segmented-styles'
import { useWasp } from '@/hooks/wefik/use-wasp'
import { configure } from '@/lib/wefik/wasp'
import { onScroll, scrollOf } from '@/lib/wefik/wasp-scroll'
import { watchMoving } from './moving'

const speeds = [1, 0.5, 0.1]
interface Mark {
  name: string
  at: number
}

/** The page as a timeline: where you are, how fast its clock runs, and a way to hold everything still. */
export function ControlBar() {
  const [marks, setMarks] = useState<Mark[]>([])
  const [scene, setScene] = useState('')
  const [speed, setSpeed] = useState(1)
  const [paused, setPaused] = useState(false)
  const [open, setOpen] = useState(false)
  const [seeThrough, setSeeThrough] = useState(false)
  const range = useRef<HTMLInputElement>(null)

  // Scrolling has a clock of its own, so it stays normal whatever this says.
  useEffect(() => configure({ speed: paused ? 0 : speed }), [paused, speed])
  useEffect(() => () => configure({ speed: 1 }), [])
  useEffect(() => {
    if (!seeThrough) return
    let stop: (() => void) | null = null
    let off = false
    void import('./xray').then(({ xray }) => {
      if (!off) stop = xray()
    })
    return () => {
      off = true
      stop?.()
    }
  }, [seeThrough])

  const root = useWasp<HTMLDivElement>((bar) => {
    const head = bar.querySelector<HTMLElement>('[data-head]')!
    const watch = watchMoving([head])
    const scenes = [...document.querySelectorAll<HTMLElement>('main [data-scene]')]
    let places: Mark[] = []
    const show = () => {
      const { position, max } = scrollOf(window)
      const progress = max > 0 ? Math.min(Math.max(position / max, 0), 1) : 0
      head.style.left = `${(progress * 100).toFixed(2)}%`
      range.current!.value = String(progress)
      const here = places.filter(({ at }) => progress >= at - 0.002).at(-1)?.name ?? ''
      range.current!.setAttribute('aria-valuetext', `${Math.round(progress * 100)}%, ${here}`)
      setScene(here)
      watch.wake()
    }
    const measure = () => {
      const { position, max } = scrollOf(window)
      places = scenes.map((element) => ({ name: element.dataset.scene!, at: Math.min(Math.max((element.getBoundingClientRect().top + position - 64) / Math.max(max, 1), 0), 1) }))
      setMarks(places)
      show()
    }
    onScroll({ trigger: document.querySelector('main')!, start: 'top bottom', end: 'bottom top', onUpdate: show })
    const sizes = new ResizeObserver(measure)
    sizes.observe(document.body)
    return () => {
      sizes.disconnect()
      watch.sleep()
    }
  })

  return (
    <div ref={root} role="region" aria-label="Page controls" className="fixed inset-x-3 bottom-3 z-40 flex flex-col items-end gap-2 sm:items-center">
      <div data-open={open} className="wasp-bar w-full max-w-3xl flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-border bg-bg p-2 shadow-lg sm:flex-nowrap">
        <button type="button" aria-pressed={paused} onClick={() => setPaused(!paused)} className="h-9 w-20 shrink-0 rounded-lg bg-fg text-sm font-medium text-bg transition-opacity hover:opacity-85">
          {paused ? 'Play all' : 'Pause all'}
        </button>
        <div role="group" aria-label="Speed" className={`${segmentedList} shrink-0`}>
          {speeds.map((each) => (
            <button key={each} type="button" aria-pressed={speed === each} onClick={() => setSpeed(each)} className={segmentedItem}>
              {each * 100}%
            </button>
          ))}
        </div>
        <button type="button" aria-pressed={seeThrough} onClick={() => setSeeThrough(!seeThrough)} className="h-9 shrink-0 rounded-lg border border-border px-3 text-sm font-medium transition-colors hover:border-muted aria-pressed:border-fg aria-pressed:bg-raised">
          X-ray
        </button>
        <div className="relative mx-2 h-9 min-w-0 grow basis-full sm:basis-0">
          <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-px bg-border" />
          {marks.map(({ name, at }) => (
            <span key={name} aria-hidden="true" className="absolute top-1/2 h-2.5 w-px -translate-y-1/2 bg-muted" style={{ left: `${at * 100}%` }} />
          ))}
          <span data-head aria-hidden="true" className="wasp-head absolute inset-y-1 left-0 -ml-1 w-2 rounded-full" />
          <input
            ref={range}
            type="range"
            aria-label="Position in the page"
            min={0}
            max={1}
            step={0.001}
            defaultValue={0}
            onChange={(event) => window.scrollTo({ top: Number(event.target.value) * scrollOf(window).max, behavior: 'instant' })}
            className="bar-range"
          />
        </div>
        <span aria-hidden="true" className="hidden w-20 shrink-0 truncate pr-2 text-right text-sm text-muted sm:block">
          {scene}
        </span>
      </div>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex h-11 items-center gap-2 rounded-full border border-border bg-bg px-4 text-sm font-medium shadow-lg sm:hidden">
        <Icon name={open ? 'close' : 'inputs'} className="size-4" />
        {open ? 'Close' : paused ? 'Paused' : speed === 1 ? 'Controls' : `${speed * 100}% speed`}
      </button>
    </div>
  )
}
