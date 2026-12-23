'use client'

import { LineReveal } from '@/components/ui/line-reveal'
import { MagneticButton } from '@/components/ui/magnetic-button'
import { PriceCard } from '@/components/ui/price-card'

const tiers = [
  { name: 'Slice', monthlyPrice: 0, yearlyPrice: 0, description: 'One loaf a month.', features: ['Pick your day'], cta: 'Start free' },
  { name: 'Loaf', monthlyPrice: 12, yearlyPrice: 10, description: 'One loaf a week.', features: ['Pick your day', 'Skip any week'], cta: 'Choose Loaf', featured: true },
]

export default function Pricing() {
  return (
    <section className="w-full max-w-2xl space-y-8 text-center">
      {/* One thing leads. */}
      <LineReveal as="h2" className="text-3xl font-medium">
        Fresh bread, on your terms.
      </LineReveal>
      {/* The part people read and compare stays still. */}
      <PriceCard tiers={tiers} className="text-left" />
      {/* And one thing answers when it is touched. */}
      <MagneticButton>Talk to the baker</MagneticButton>
    </section>
  )
}
