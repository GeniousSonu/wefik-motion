'use client'

import { useEffect, useRef, useState } from 'react'
import { cubicBezier, onFrame, prefersReducedMotion, spring, toLinear } from '@/lib/wefik/wasp'
import { action, Bench, Choice, Output, quiet, Slider } from './ui'

type Bezier = [number, number, number, number]
const curves: Record<string, Bezier> = { sting: [0.16, 1, 0.3, 1], strike: [0.6, -0.28, 0.2, 1.3], ease: [0.25, 0.1, 0.25, 1], out: [0.22, 0.61, 0.36, 1], inOut: [0.65, 0, 0.35, 1], in: [0.55, 0.06, 0.68, 0.19] }
const springs: Record<string, [number, number, number]> = { gentle: [120, 20, 1], lively: [180, 12, 1], bouncy: [300, 10, 1], stiff: [400, 40, 1] }
/** The graph leaves room above and below, for curves that overshoot. */
const y = (value: number) => 150 - value * 100
const x = (value: number) => value * 100

export function EasingEditor() {
  const [mode, setMode] = useState<'Curve' | 'Spring'>('Curve')
  const [bezier, setBezier] = useState<Bezier>(curves.sting)
  const [parts, setParts] = useState(springs.lively)
  const [seconds, setSeconds] = useState(0.8)
  const [run, setRun] = useState(0)
  const graph = useRef<SVGSVGElement>(null)
  const ball = useRef<HTMLDivElement>(null)
  const held = useRef<0 | 2 | null>(null)

  const isSpring = mode === 'Spring'
  const ease = isSpring ? spring({ stiffness: parts[0], damping: parts[1], mass: parts[2] }) : cubicBezier(...bezier)
  const duration = isSpring ? Number(ease.duration!.toFixed(2)) : seconds
  const css = isSpring ? toLinear(ease, 40) : `cubic-bezier(${bezier.join(', ')})`
  const line = Array.from({ length: 81 }, (_, index) => `${index ? 'L' : 'M'}${x(index / 80).toFixed(2)} ${y(ease(index / 80)).toFixed(2)}`).join('')

  // Plays the curve once for every change, so moving a slider answers with movement.
  const key = `${mode} ${bezier} ${parts} ${seconds} ${run}`
  useEffect(() => {
    if (prefersReducedMotion() && !run) return
    let time = 0
    const place = (at: number) => {
      const value = ease(at)
      if (ball.current) ball.current.style.left = `calc(${value * 100}% - ${value * 40}px)`
    }
    const stop = onFrame((delta) => {
      time += delta
      place(Math.min(time / duration, 1))
      if (time >= duration) stop()
    })
    return stop
    // `key` stands for everything the curve is made from.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  const grab = (event: React.PointerEvent) => {
    const handle = (event.target as Element).getAttribute('data-handle')
    if (handle === null) return
    held.current = Number(handle) as 0 | 2
    graph.current?.setPointerCapture(event.pointerId)
  }
  const drag = (event: React.PointerEvent) => {
    if (held.current === null || !graph.current) return
    const box = graph.current.getBoundingClientRect()
    const px = Math.min(Math.max((event.clientX - box.left) / box.width, 0), 1)
    const py = (150 - ((event.clientY - box.top) / box.height) * 200) / 100
    const next = [...bezier] as Bezier
    next[held.current] = Number(px.toFixed(2))
    next[held.current + 1] = Number(Math.min(Math.max(py, -0.5), 1.5).toFixed(2))
    setBezier(next)
  }

  return (
    <Bench
      controls={
        <>
          <Choice label="Kind" value={mode} options={['Curve', 'Spring']} onChange={setMode} />
          <div role="group" aria-label="Presets" className="flex flex-wrap gap-1.5">
            {Object.keys(isSpring ? springs : curves).map((name) => (
              <button key={name} type="button" onClick={() => (isSpring ? setParts(springs[name]) : setBezier(curves[name]))} className={quiet}>
                {name}
              </button>
            ))}
          </div>
          {isSpring ? (
            <>
              <Slider label="Stiffness" value={parts[0]} min={20} max={600} step={5} onChange={(value) => setParts([value, parts[1], parts[2]])} />
              <Slider label="Damping" value={parts[1]} min={3} max={60} onChange={(value) => setParts([parts[0], value, parts[2]])} />
              <Slider label="Mass" value={parts[2]} min={0.2} max={5} step={0.1} onChange={(value) => setParts([parts[0], parts[1], value])} />
              <p className="text-sm text-muted">Settles in {duration} seconds.</p>
            </>
          ) : (
            <>
              {(['First handle, across', 'First handle, up', 'Second handle, across', 'Second handle, up'] as const).map((label, index) => (
                <Slider key={label} label={label} value={bezier[index]} min={index % 2 ? -0.5 : 0} max={index % 2 ? 1.5 : 1} step={0.01} onChange={(value) => setBezier(bezier.map((old, at) => (at === index ? value : old)) as Bezier)} />
              ))}
              <Slider label="Duration" value={seconds} min={0.1} max={3} step={0.05} unit="s" onChange={setSeconds} />
            </>
          )}
        </>
      }
    >
      <div className="grid gap-4 rounded-xl border border-border bg-code p-4 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] sm:items-center sm:gap-8 sm:p-6">
        <svg
          ref={graph}
          viewBox="0 0 100 200"
          role="img"
          aria-label="The curve: time runs across, progress runs up"
          className={`mx-auto h-72 w-full max-w-56 overflow-visible ${isSpring ? '' : 'touch-none'}`}
          preserveAspectRatio="none"
          onPointerDown={grab}
          onPointerMove={drag}
          onPointerUp={() => (held.current = null)}
          onPointerCancel={() => (held.current = null)}
        >
          <path d="M0 150H100M0 50H100" className="stroke-border" vectorEffect="non-scaling-stroke" />
          <path d="M0 150V50M100 150V50" className="stroke-border" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
          {!isSpring && <path d={`M0 150L${x(bezier[0])} ${y(bezier[1])}M100 50L${x(bezier[2])} ${y(bezier[3])}`} className="stroke-muted" vectorEffect="non-scaling-stroke" />}
          <path d={line} fill="none" strokeWidth="2.5" className="stroke-accent" vectorEffect="non-scaling-stroke" />
          {!isSpring &&
            ([0, 2] as const).map((index) => (
              <ellipse
                key={index}
                cx={x(bezier[index])}
                cy={y(bezier[index + 1])}
                rx="4.5"
                ry="6"
                className="cursor-grab fill-fg stroke-code active:cursor-grabbing"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
                data-handle={index}
              />
            ))}
        </svg>
        <div className="space-y-5">
          <div className="relative h-10 rounded-full bg-raised">
            <div ref={ball} className="absolute top-0 left-0 size-10 rounded-full bg-accent" />
          </div>
          <button type="button" onClick={() => setRun((current) => current + 1)} className={action}>
            Play again
          </button>
        </div>
      </div>
      <Output title="CSS" code={`transition: transform ${Math.round(duration * 1000)}ms ${css};`} />
      <Output title="WASP" code={isSpring ? `animate('.box', { x: 200 }, {\n  ease: spring({ stiffness: ${parts[0]}, damping: ${parts[1]}, mass: ${parts[2]} }),\n})` : `animate('.box', { x: 200 }, { duration: ${duration}, ease: [${bezier.join(', ')}] })`} />
    </Bench>
  )
}
