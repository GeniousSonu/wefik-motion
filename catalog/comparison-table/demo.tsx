'use client'

import { ComparisonTable, type ComparisonTableProps } from '@/components/ui/comparison-table'

const columns = [
  { key: 'starter', label: 'Starter' },
  { key: 'pro', label: 'Pro', featured: true },
  { key: 'scale', label: 'Scale' },
  { key: 'enterprise', label: 'Enterprise' },
]

const rows = [
  { feature: 'Projects', values: { starter: '1', pro: 'Unlimited', scale: 'Unlimited', enterprise: 'Unlimited' } },
  { feature: 'Team members', values: { starter: '1', pro: '10', scale: '50', enterprise: 'Unlimited' } },
  { feature: 'Storage', values: { starter: '500 MB', pro: '20 GB', scale: '100 GB', enterprise: 'Custom' } },
  { feature: 'API access', values: { starter: false, pro: true, scale: true, enterprise: true } },
  { feature: 'Custom domains', values: { starter: false, pro: true, scale: true, enterprise: true } },
  { feature: 'Analytics', values: { starter: 'Basic', pro: 'Advanced', scale: 'Advanced', enterprise: 'Custom' } },
  { feature: 'SSO / SAML', values: { starter: false, pro: false, scale: true, enterprise: true } },
  { feature: 'Audit log', values: { starter: false, pro: false, scale: true, enterprise: true } },
  { feature: 'SLA', values: { starter: 'N/A', pro: '99.9%', scale: '99.95%', enterprise: '99.99%' } },
  { feature: 'Support', values: { starter: 'Community', pro: 'Email', scale: 'Priority', enterprise: 'Dedicated' } },
]

export default function ComparisonTableDemo(props: Partial<ComparisonTableProps>) {
  return (
    <div className="w-full max-w-3xl mx-auto p-6">
      <ComparisonTable
        {...props}
        columns={columns}
        rows={rows}
      />
    </div>
  )
}
