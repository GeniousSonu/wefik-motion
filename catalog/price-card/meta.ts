import type { ComponentMeta } from '../types'

export const priceCard: ComponentMeta = {
  name: 'price-card',
  title: 'Price Card',
  description: 'Pricing tiers with a monthly/yearly toggle, an animated price rollover, and one highlighted plan.',
  category: 'cards',
  addedIn: '0.4.0',
  tags: ['pricing', 'pricing table', 'subscription', 'billing toggle', 'plan comparison', 'saas pricing'],
  about: {
    use: 'The go-to pattern for SaaS landing pages with two to four tiers. The yearly toggle and savings badge nudge users towards annual plans. Mark one tier as featured to draw the eye. If you have more than four tiers, a comparison table is clearer. Avoid using this for one-off purchases that do not have a recurring period.',
    how: 'The monthly/yearly toggle swaps the price shown; the rolling animation is a CSS grid stack with two values occupying the same cell, one fading out and one fading in. The featured card inverts its background and button colours. All price text is accessible as written; the animation is purely visual with aria-hidden wrapping.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe'],
  files: [{ path: 'registry/ui/price-card.tsx', type: 'registry:ui' }],
  props: [
    { name: 'tiers', type: 'PriceTier[]', description: 'The plans, in order. Each has name, monthlyPrice, yearlyPrice, description, features, cta, and an optional featured flag.' },
    { name: 'currency', type: 'string', default: "'$'", description: 'Currency symbol prepended to non-zero prices.' },
    { name: 'savingsBadge', type: 'string', default: "'Save 20%'", description: 'Label for the discount badge shown on the yearly toggle.' },
  ],
  controls: [
    { type: 'text', prop: 'currency', label: 'Currency symbol', default: '$' },
    { type: 'text', prop: 'savingsBadge', label: 'Savings badge', default: 'Save 20%' },
  ],
  usage: `'use client'

import { PriceCard } from '@/components/ui/price-card'

export function Example() {
  return (
    <PriceCard
      tiers={[
        { name: 'Starter', monthlyPrice: 0, yearlyPrice: 0, description: 'For side projects and solo builders.', features: ['5 projects', '10 GB storage', 'Community support'], cta: 'Get started' },
        { name: 'Pro', monthlyPrice: 29, yearlyPrice: 23, description: 'Everything a growing team needs.', features: ['Unlimited projects', '100 GB storage', 'Priority support', 'Team members'], cta: 'Start free trial', featured: true },
      ]}
    />
  )
}`,
  related: ['stat-card', 'border-light-card', 'expand-card'],
}
