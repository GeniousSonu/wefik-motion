'use client'

import { useWasp } from '@/hooks/wefik/use-wasp'
import { prefersReducedMotion, stagger, timeline } from '@/lib/wefik/wasp'
import { onScroll } from '@/lib/wefik/wasp-scroll'
import { Heading } from './Heading'

const steps = [
  { title: 'Start with one', text: 'A tween takes something from here to there.', code: ".to('.tile', { x: 0, rotate: 180 })" },
  { title: 'Let the rest follow', text: 'A stagger gives each its own moment.', code: ".to('.tile', { x: spread }, { stagger: 0.06 })" },
  { title: 'Tie them together', text: 'Lines draw themselves along the way.', code: ".to('.thread', { strokeDashoffset: [1, 0] }, { at: '<' })" },
  { title: 'Bring it home', text: 'And everything lands in its place.', code: ".to('.tile', { rotateX: 58, rotate: 45, y: stack })" },
]
const SPREAD = 58
const wave = [16, -30, 22, -26, 10]

/** One timeline of four steps. The scrollbar is its playhead, and the page holds still while it plays. */
export function Story() {
  const root = useWasp<HTMLElement>(() => {
    if (prefersReducedMotion()) return
    const line = timeline({ autoplay: false, defaults: { duration: 0.8, ease: 'inOut' } })
      .set('.tile', { x: -120, y: 0, rotate: 0, rotateX: 0 })
      .set('.thread', { strokeDashoffset: 1, opacity: 1 })
      .to('.tile', { x: 0, rotate: 180 }, { at: 0 })
      .to('.tile', { x: (index) => (index - 2) * SPREAD }, { at: 1, ease: 'outBack', stagger: stagger(0.06, { from: 'center' }) })
      .to('.tile', { y: (index) => wave[index] }, { at: 2, stagger: 0.04 })
      .to('.thread', { strokeDashoffset: [1, 0] }, { at: 2.1 })
      .to('.thread', { opacity: [1, 0] }, { at: 3, duration: 0.3 })
      .to('.tile', { x: 0, y: (index) => (2 - index) * 26, rotateX: 58, rotate: 225 }, { at: 3, stagger: 0.04 })
    steps.forEach((_, index) => line.to(`[data-step="${index}"]`, { scaleY: [0, 1] }, { at: index, duration: 1, ease: 'linear' }))
    onScroll({ trigger: '[data-scene]', pin: true, scrub: 0.15, start: 'top top', end: '+=260%', animation: line })
  })

  return (
    <section ref={root} aria-label="Scroll story" className="py-20">
      <Heading lead="Scroll, and it plays." tail="WASP reads the bar.">
        Four steps on one timeline, with the scrollbar as its playhead. Scroll back and it runs backwards.
      </Heading>
      <div data-scene className="grid min-h-svh content-start gap-8 pt-24 pb-6 lg:grid-cols-2 lg:gap-10">
        {/* Without movement the last picture stands beside the four steps. */}
        <div aria-hidden="true" className="relative grid h-[clamp(11rem,calc(100svh-29rem),24rem)] place-items-center overflow-hidden rounded-[1.25rem] border border-border bg-code lg:order-2 lg:h-[clamp(24rem,calc(100svh-9rem),40rem)]">
          <svg viewBox="0 0 320 160" className="absolute w-80 overflow-visible" fill="none">
            <path className="thread stroke-fg/50" d="M44 96C66 96 80 50 102 50S138 102 160 102 196 54 218 54 254 90 276 90" pathLength={1} strokeDasharray="1" strokeDashoffset={1} strokeWidth="2" strokeLinecap="round" />
          </svg>
          {wave.map((_, index) => (
            <span key={index} className="tile absolute size-12 rounded-lg border border-black/10 bg-accent shadow-lg" style={{ transform: `translate3d(0, ${(2 - index) * 26}px, 0) rotateX(58deg) rotate(225deg)`, filter: `brightness(${0.7 + index * 0.09})` }} />
          ))}
        </div>
        <ol className="space-y-5 lg:flex lg:flex-col lg:justify-between lg:space-y-0">
          {steps.map(({ title, text, code }, index) => (
            <li key={title} className="relative pl-6">
              <span aria-hidden="true" className="absolute inset-y-0 left-0 w-0.5 overflow-hidden rounded-full bg-raised">
                <span data-step={index} className="block h-full origin-top bg-accent" />
              </span>
              <h3 className="text-lg font-medium md:text-2xl">{title}</h3>
              <p className="mt-1 text-sm text-muted md:text-base">{text}</p>
              <code className="mt-2 hidden font-mono text-xs break-words text-muted sm:block">{code}</code>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
