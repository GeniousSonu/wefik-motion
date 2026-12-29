'use client'

import { useRef } from 'react'
import { useWasp } from '@/hooks/wefik/use-wasp'
import { prefersReducedMotion, responsive, timeline, type EaseName, type Vars } from '@/lib/wefik/wasp'
import { onScroll } from '@/lib/wefik/wasp-scroll'
import { watchMoving } from './moving'

interface Step {
  name: string
  target: string
  vars: Vars
  options: { at: number; duration: number; stagger?: number; ease?: EaseName }
}
const HOLES = 35

// The motion, the tracks and the code beside them are all made from this list, so they cannot disagree.
const steps: Step[] = [
  { name: 'Card', target: '.card', vars: { y: [90, 0], opacity: [0, 1] }, options: { at: 0, duration: 0.8 } },
  { name: 'Body', target: '.body', vars: { y: [-220, 0], rotate: [-16, 0] }, options: { at: 0.5, duration: 0.9, ease: 'outBack' } },
  { name: 'Aerial', target: '.aerial', vars: { scaleY: [0, 1] }, options: { at: 1.2, duration: 0.6 } },
  { name: 'Grille', target: '.hole', vars: { scale: [0, 1] }, options: { at: 1.4, duration: 0.4, stagger: 0.02, ease: 'outBack' } },
  { name: 'Dial', target: '.dial', vars: { scale: [0, 1], rotate: [-240, 0] }, options: { at: 1.9, duration: 1 } },
  { name: 'Words', target: '.word', vars: { y: ['110%', '0%'] }, options: { at: 2.5, duration: 0.6, stagger: 0.1 } },
  { name: 'Button', target: '.buy', vars: { scale: [0, 1] }, options: { at: 3.1, duration: 0.6, ease: 'outBack' } },
]
const counts: Record<string, number> = { '.hole': HOLES, '.word': 3 }
const lengthOf = ({ target, options }: Step) => options.duration + (options.stagger ?? 0) * ((counts[target] ?? 1) - 1)
const TOTAL = Math.max(...steps.map((step) => step.options.at + lengthOf(step)))

const print = (value: unknown): string =>
  Array.isArray(value) ? `[${value.map(print).join(', ')}]` : typeof value === 'object' && value ? `{ ${Object.entries(value).map(([key, each]) => `${key}: ${print(each)}`).join(', ')} }` : typeof value === 'string' ? `'${value}'` : String(value)
const percent = (seconds: number) => `${(seconds / TOTAL) * 100}%`

/** A product card that puts itself together while you hold its playhead. The scrollbar holds it too. */
export function TimelineScene() {
  const goTo = useRef<(progress: number) => void>(() => {})
  const root = useWasp<HTMLElement>((section) => {
    const one = <T extends HTMLElement>(selector: string) => section.querySelector<T>(selector)!
    const rows = steps.map((_, index) => [...section.querySelectorAll<HTMLElement>(`[data-row="${index}"]`)])
    const fills = steps.map((_, index) => one(`[data-fill="${index}"]`))
    const [head, clock, range] = [one('[data-playhead]'), one('[data-clock]'), one<HTMLInputElement>('input[type="range"]')]
    const watch = watchMoving([head])

    const show = (progress: number) => {
      const now = progress * TOTAL
      head.style.left = `${(progress * 100).toFixed(2)}%`
      clock.textContent = `${now.toFixed(2)} s`
      range.value = String(progress)
      range.setAttribute('aria-valuetext', `${now.toFixed(2)} seconds`)
      let latest = 0
      steps.forEach((step, index) => {
        const done = Math.min(Math.max((now - step.options.at) / lengthOf(step), 0), 1)
        fills[index].style.transform = `scaleX(${done.toFixed(4)})`
        rows[index].forEach((row) => row.toggleAttribute('data-active', done > 0 && done < 1))
        if (now >= step.options.at) latest = index
      })
      rows.forEach((group, index) => group.forEach((row) => row.toggleAttribute('data-latest', index === latest)))
      watch.wake()
    }

    const line = timeline({ autoplay: false, defaults: { ease: 'sting' }, onUpdate: show })
    for (const { target, vars, options } of steps) line.to(target, vars, options)

    const hold = (progress: number) => void line.pause().progress(progress)
    goTo.current = hold
    if (prefersReducedMotion()) {
      line.progress(1)
      return watch.sleep
    }
    // The same line as in the styles: below it the whole scene does not fit in the view.
    responsive({
      '(min-height: 40rem)': () => {
        const trigger = onScroll({ trigger: section, scrub: 0.12, animation: line, start: 'top top', end: 'bottom bottom' })
        // One playhead: moving it moves the page, so the two can never drift apart.
        goTo.current = (progress) => window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * progress, behavior: 'instant' })
      },
      '(max-height: 39.99rem)': () => {
        goTo.current = hold
        // Drawn once now, so the readout agrees with a card that has not begun.
        line.progress(line.progress())
        onScroll({ trigger: section, start: 'top 40%', once: true, animation: line })
      },
    })
    return watch.sleep
  })

  return (
    <section ref={root} id="timelines" data-scene="Timeline" aria-labelledby="timelines-title" className="wasp-timeline relative">
      <div data-hold className="wasp-hold mx-auto flex max-w-[90rem] flex-col gap-4 px-4 pt-20 pb-24 md:px-8">
        <div className="flex items-end justify-between gap-6">
          <h2 id="timelines-title" className="font-display text-4xl leading-none font-extrabold uppercase md:text-6xl">
            Hold the playhead
          </h2>
          <p className="hidden max-w-xs text-sm text-pretty text-muted md:block">Seven steps on one timeline. Scroll or drag to play it, in either direction.</p>
        </div>

        <div className="grid min-h-0 grow gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-6">
          <div data-preview className="grid min-h-0 place-items-center overflow-hidden rounded-2xl bg-raised p-2">
            <div className="card w-full max-w-72 rounded-2xl border border-border bg-bg p-3 shadow-xl sm:p-4">
              <Radio />
              <p className="mt-3 overflow-hidden text-lg leading-tight font-medium">
                {['Field', 'radio', 'No. 7'].map((word) => (
                  <span key={word} className="inline-block overflow-hidden pr-[0.25em] align-top">
                    <span className="word inline-block">{word}</span>
                  </span>
                ))}
              </p>
              <div className="mt-2 flex items-center justify-between gap-3 text-sm text-muted">
                Sample product
                <span className="buy inline-block rounded-full bg-fg px-3 py-1.5 font-medium text-bg">Add to bag</span>
              </div>
            </div>
          </div>
          <ol aria-label="The code" className="wasp-code min-w-0 self-center font-mono text-xs leading-5 lg:space-y-1 lg:text-[0.8125rem]">
            {steps.map(({ name, target, vars, options }, index) => (
              <li key={name} data-row={index} className="rounded-md px-2 py-1 break-words text-muted transition-colors">
                {`.to('${target}', ${print(vars)}, ${print(options)})`}
              </li>
            ))}
          </ol>
        </div>

        <div className="grid grid-cols-[4rem_minmax(0,1fr)] gap-x-3 text-xs">
          <span data-clock className="self-center font-mono tabular-nums">
            {TOTAL.toFixed(2)} s
          </span>
          <span aria-hidden="true" className="flex justify-between pb-1 font-mono text-muted">
            {[0, 1, 2, 3].map((second) => (
              <span key={second} className="w-0" style={{ marginRight: second === 3 ? percent(TOTAL - 3) : undefined }}>
                {second}
              </span>
            ))}
          </span>
          <div aria-hidden="true" className="space-y-1">
            {steps.map(({ name }, index) => (
              <span key={name} data-row={index} className="wasp-label block h-4 leading-4 text-muted lg:h-5 lg:leading-5">
                {name}
              </span>
            ))}
          </div>
          <div className="relative space-y-1 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-accent">
            {steps.map((step, index) => (
              <span key={step.name} aria-hidden="true" className="relative block h-4 rounded-sm bg-raised lg:h-5">
                <span data-row={index} className="absolute inset-y-0 overflow-hidden rounded-sm bg-border" style={{ left: percent(step.options.at), width: percent(lengthOf(step)) }}>
                  <span data-fill={index} className="wasp-fill block h-full origin-left" />
                </span>
              </span>
            ))}
            <span data-playhead aria-hidden="true" className="wasp-head pointer-events-none absolute -inset-y-1 left-full z-10 -ml-0.5 w-1 rounded-full" />
            <input type="range" min={0} max={1} step={0.001} defaultValue={1} aria-label="Timeline playhead" onChange={(event) => goTo.current(Number(event.target.value))} className="bar-range z-20" />
          </div>
        </div>
        <div role="group" aria-label="Steps" className="hidden flex-wrap gap-2 motion-reduce:flex">
          {steps.map((step, index) => (
            <button key={step.name} type="button" onClick={() => goTo.current((step.options.at + lengthOf(step)) / TOTAL)} className="min-h-9 rounded-lg border border-border bg-surface px-3 text-sm">
              {index + 1}. {step.name}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

function Radio() {
  return (
    <div aria-hidden="true" className="wasp-radio relative grid place-items-center">
      <div className="body relative aspect-[8/5] h-[72%] translate-y-[14%] rounded-2xl bg-fg p-[5%]">
        <span className="aerial absolute right-[12%] bottom-full h-[42%] w-1 origin-bottom rounded-t-full bg-muted" />
        <div className="grid h-full grid-cols-[3fr_2fr] items-center gap-[8%]">
          <div className="grid grid-cols-7 gap-[6%]">
            {Array.from({ length: HOLES }, (_, index) => (
              <span key={index} className="hole aspect-square rounded-full bg-bg" />
            ))}
          </div>
          <span className="dial relative block aspect-square rounded-full border-[3px] border-bg">
            <span className="absolute top-[10%] left-1/2 -ml-0.5 h-[32%] w-1 rounded-full bg-bg" />
          </span>
        </div>
      </div>
    </div>
  )
}
