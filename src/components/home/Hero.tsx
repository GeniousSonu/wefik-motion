'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Icon } from '@/components/docs/icons'
import { Reeds } from './Reeds'
import { Unfold } from './Unfold'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'

const tones = ['from-sky-400 to-blue-600', 'from-rose-400 to-red-600', 'from-lime-400 to-emerald-600', 'from-amber-300 to-orange-600']
const icons = ['buttons', 'text', 'cursor', 'cards', 'loaders', 'inputs', 'liquid-glass', 'line-animation'] as const

/** A small picture that opens between two words and keeps changing; a click moves it on. */
function Slot({ offset, delay }: { offset: number; delay: number }) {
  const [step, setStep] = useState(offset)
  const motionSafe = useMotionSafe()

  useEffect(() => {
    if (!motionSafe) return
    const timer = setInterval(() => setStep((current) => current + 1), 2400)
    return () => clearInterval(timer)
  }, [motionSafe])

  return (
    <span aria-hidden="true" className="hero-slot" style={{ '--slot-delay': `${delay}s` } as React.CSSProperties}>
      <span className="hero-slot-tile" onClick={() => setStep((current) => current + 1)}>
        {icons.map((icon, index) => (
          <span key={icon} data-active={index === step % icons.length} className={`hero-slot-layer bg-gradient-to-br text-white ${tones[index % tones.length]}`}>
            <Icon name={icon} className="size-[0.6em]" />
          </span>
        ))}
      </span>
    </span>
  )
}

const enter = (delay: number) => ({ '--enter-delay': `${delay}s` }) as React.CSSProperties

export function Hero({ components, kinds }: { components: number; kinds: number }) {
  return (
    <section aria-label="Introduction" className="relative isolate pt-20 pb-60 text-center md:pt-28 md:pb-72">
      <Reeds />
      {/* Faint and blurred from the first frame, never absent: Chrome does not count text that starts at nothing until it is next redrawn, seconds later. */}
      <h1 style={{ '--enter-from': 0.25 } as React.CSSProperties} className="text-5xl leading-none font-medium tracking-[-0.022em] break-words md:text-[5rem]">
        <span className="enter block">
          Motion{' '}
          <Slot offset={0} delay={0.9} />{' '}
          that
        </span>{' '}
        <span className="enter block text-muted" style={enter(0.1)}>
          <Slot offset={3} delay={1.05} />{' '}
          unfolds.
        </span>
      </h1>
      <p className="enter mx-auto mt-6 max-w-2xl text-muted" style={enter(0.2)}>
        {components} animated React components in {kinds} categories, and WASP, the engine that moves them. Preview one, change it, copy the code.
      </p>
      <div className="enter mt-8 flex flex-wrap justify-center gap-2.5" style={enter(0.3)}>
        <Link href="/components" className="rounded-3xl bg-fg px-4 py-2 text-sm font-medium text-bg transition-opacity hover:opacity-85">
          Browse components
        </Link>
        <Link href="/wasp" className="rounded-3xl bg-raised px-4 py-2 text-sm font-medium transition-opacity hover:opacity-80">
          Meet WASP
        </Link>
      </div>
      <div className="enter mt-3 flex flex-wrap justify-center gap-x-6 text-sm text-muted" style={enter(0.4)}>
        <Link href="/docs/installation" className="inline-flex min-h-11 items-center gap-2 transition-colors hover:text-fg md:min-h-9">
          How to install <span aria-hidden="true">→</span>
        </Link>
        <Unfold className="min-h-11 text-fg underline decoration-accent decoration-2 underline-offset-4 transition-opacity hover:opacity-70 md:min-h-9" />
      </div>
    </section>
  )
}
