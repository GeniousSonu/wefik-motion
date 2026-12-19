'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Icon } from '@/components/docs/icons'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { catalog } from '@/catalog/index'
import { categories } from './categories'

const tones = ['from-sky-400 to-blue-600', 'from-violet-400 to-purple-700', 'from-lime-400 to-emerald-600', 'from-amber-300 to-orange-600']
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

export function Hero() {
  return (
    <section aria-label="Introduction" className="pt-20 pb-24 text-center md:pt-28">
      <h1 className="text-5xl leading-none font-medium tracking-[-0.022em] break-words md:text-[5rem]">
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
        {catalog.length} animated React components you install one at a time, and {categories.length} kinds to choose from.
      </p>
      <div className="enter mt-8 flex flex-wrap justify-center gap-2.5" style={enter(0.3)}>
        <Link href="/components" className="rounded-3xl bg-fg px-4 py-2 text-sm font-medium text-bg transition-opacity hover:opacity-85">
          Browse components
        </Link>
        <Link href="/docs/installation" className="rounded-3xl bg-raised px-4 py-2 text-sm font-medium transition-opacity hover:opacity-80">
          How to install
        </Link>
      </div>
      <Link href="/components/category/line-animation" className="enter mt-5 inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-fg" style={enter(0.4)}>
        Explore line animations <span aria-hidden="true">→</span>
      </Link>
    </section>
  )
}
