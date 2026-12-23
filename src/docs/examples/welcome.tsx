'use client'

import { AnimatedCounter } from '@/components/ui/animated-counter'
import { LineReveal } from '@/components/ui/line-reveal'
import { MagneticButton } from '@/components/ui/magnetic-button'

export default function Welcome() {
  return (
    <section className="max-w-md space-y-6 text-center">
      <LineReveal as="h2" className="text-3xl font-medium">
        Bread worth getting up early for.
      </LineReveal>
      <p className="text-neutral-600 dark:text-neutral-400">
        <AnimatedCounter value={240} /> loaves, every morning.
      </p>
      <MagneticButton>Reserve one</MagneticButton>
    </section>
  )
}
