'use client'

import { PriceCard, type PriceCardProps } from '@/components/ui/price-card'

const tiers = [
  {
    name: 'Starter',
    monthlyPrice: 0,
    yearlyPrice: 0,
    description: 'For side projects and solo builders who want to move fast.',
    features: ['5 projects', '10 GB storage', 'Community support', 'Basic analytics'],
    cta: 'Get started free',
  },
  {
    name: 'Pro',
    monthlyPrice: 29,
    yearlyPrice: 23,
    description: 'Everything a growing team needs to ship with confidence.',
    features: ['Unlimited projects', '100 GB storage', 'Priority support', 'Advanced analytics', 'Custom domains'],
    cta: 'Start 14-day trial',
    featured: true,
  },
  {
    name: 'Scale',
    monthlyPrice: 79,
    yearlyPrice: 63,
    description: 'High-volume teams with strict SLAs and audit requirements.',
    features: ['Unlimited projects', '1 TB storage', 'Dedicated support', 'SSO & SAML', 'Audit logs', 'SLA 99.99%'],
    cta: 'Contact sales',
  },
]

export default function PriceCardDemo(props: PriceCardProps) {
  return (
    <div className="w-full max-w-3xl mx-auto p-6">
      <PriceCard {...props} tiers={tiers} />
    </div>
  )
}
