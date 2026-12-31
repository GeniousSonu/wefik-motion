'use client'

import { useRef } from 'react'
import { useWasp } from '@/hooks/wefik/use-wasp'
import { prefersReducedMotion } from '@/lib/wefik/wasp'
import { drag } from '@/lib/wefik/wasp-gesture'
import { chase, type Chase } from '@/lib/wefik/wasp-physics'
import { onScroll } from '@/lib/wefik/wasp-scroll'
import { watchMoving } from './moving'

const swing = { stiffness: 150, damping: 9 }

/** The name, as wide as the screen. Every letter can be picked up and thrown, and all of them lean as the page scrolls. */
export function Hero({ title, lead, children }: { title: string; lead: string; children: React.ReactNode }) {
  const throwAll = useRef(() => {})
  const root = useWasp<HTMLElement>((section) => {
    const letters = [...section.querySelectorAll<HTMLElement>('[data-letter]')]
    const faces = letters.map((letter) => letter.firstElementChild as HTMLElement)
    const watch = watchMoving(letters, (letter) => letter.style.cssText + (letter.firstElementChild as HTMLElement).style.cssText)
    const hops: Chase<'y' | 'rotate'>[] = faces.map((face) => chase(face, { y: 0, rotate: 0 }, swing))
    const leans = faces.map((face, index) => chase(face, { skewX: 0 }, { stiffness: 190 - index * 25, damping: 13 }))
    letters.forEach((letter) => {
      drag(letter, { snap: { x: [0], y: [0] }, spring: swing, step: 0, onStart: watch.wake })
      // The letters fill a phone. A finger going up or down there has to scroll the page.
      letter.style.touchAction = 'pan-y'
    })

    const timers: ReturnType<typeof setTimeout>[] = []
    throwAll.current = () => {
      watch.wake()
      hops.forEach((hop, index) => timers.push(setTimeout(() => hop.push({ y: -1500, rotate: index % 2 ? 130 : -130 }), index * 70)))
    }
    // The text is there from the first paint. This only shows that it can move.
    if (!prefersReducedMotion() && scrollY < 40) timers.push(setTimeout(throwAll.current, 500))

    let calm: ReturnType<typeof setTimeout>
    onScroll({
      trigger: section,
      start: 'top top',
      end: 'bottom top',
      onUpdate: ({ velocity, active }) => {
        if (!active || !velocity || prefersReducedMotion()) return
        watch.wake()
        leans.forEach((lean) => lean.to({ skewX: Math.max(-16, Math.min(16, velocity / -110)) }))
        clearTimeout(calm)
        calm = setTimeout(() => leans.forEach((lean) => lean.to({ skewX: 0 })), 90)
      },
    })
    return () => {
      timers.forEach(clearTimeout)
      clearTimeout(calm)
      watch.sleep()
    }
  })

  return (
    <section ref={root} id="hero" data-scene="WASP" aria-label="Introduction" className="flex flex-col justify-between gap-6 overflow-x-clip px-4 pt-4 pb-16 md:min-h-[calc(100svh-7.5rem)] md:pb-24">
      <h1 className="wasp-name font-display font-extrabold uppercase select-none">
        <span className="sr-only">{title}</span>
        {[...'WASP'].map((letter) => (
          <span key={letter} data-letter aria-hidden="true">
            <span>{letter}</span>
          </span>
        ))}
      </h1>
      <div className="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-12">
        <div className="space-y-2">
          <p className="max-w-xl text-2xl leading-tight font-medium text-balance md:text-4xl">{lead}</p>
          <button type="button" onClick={() => throwAll.current()} className="min-h-11 text-left text-sm text-muted underline underline-offset-4 transition-colors hover:text-fg motion-reduce:hidden md:min-h-9">
            Grab a letter, or press here to throw them all
          </button>
        </div>
        <div className="flex min-w-0 flex-col gap-3 xl:flex-row xl:items-end">{children}</div>
      </div>
    </section>
  )
}
