import type { BlockMeta } from '../types'

export const pricingTable: BlockMeta = {
  name: 'pricing-table',
  title: 'Pricing Table',
  description: 'Plans with a monthly and yearly switch, and a table underneath that compares them line by line.',
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'price-card'],
  files: [{ path: 'registry/blocks/pricing-table.tsx', type: 'registry:component' }],
  addedIn: '0.4.0',
  tags: ['pricing', 'plans', 'billing', 'comparison table', 'monthly yearly', 'saas pricing'],
  about: {
    use: 'For two to four plans that people will want to compare. Mark one as featured, and put only what differs in the table. Both prices are per month, so give the yearly plan as its monthly share. For a one-off price a single card says it better.',
    how: 'The cards are the PriceCard component and share its switch between the two prices of each plan. The comparison is a real table with row and column headings, and its ticks and dashes carry text for screen readers. On a narrow screen the table scrolls sideways inside its own box rather than pushing the page wider.',
  },
  props: [
    { name: 'eyebrow', type: 'string', default: '\'Membership\'', description: 'Section eyebrow.' },
    { name: 'heading', type: 'React.ReactNode', default: '\'Pick a plan, start climbing.\'', description: 'Section headline.' },
    { name: 'tiers', type: 'React.ComponentProps<typeof PriceCard>[\'tiers\']', description: 'Pricing tiers passed to PriceCard.' },
    { name: 'currency', type: 'string', default: '\'£\'', description: 'Currency symbol.' },
    { name: 'savingsBadge', type: 'string', default: '\'Two months free\'', description: 'Shown beside the switch when yearly is chosen.' },
    { name: 'compareRows', type: 'CompareRow[]', description: 'Comparison table rows.' },
    { name: 'showComparison', type: 'boolean', default: 'true', description: 'Show the comparison table.' },
    { name: 'comparisonHeading', type: 'string', default: '\'What is included\'', description: 'Label for the comparison section.' },
  ],
  usage: `import { PricingTable } from '@/components/pricing-table'

export function Example() {
  return (
    <PricingTable
      heading="Desks by the month."
      currency="$"
      tiers={[
        { name: 'Hot desk', monthlyPrice: 120, yearlyPrice: 100, description: 'Any free seat, weekdays.', features: ['Wi-Fi', 'Coffee'], cta: 'Take a seat' },
        { name: 'Own desk', monthlyPrice: 240, yearlyPrice: 200, description: 'Yours, with a drawer that locks.', features: ['Everything in Hot desk', 'Day and night'], cta: 'Pick a desk', featured: true },
      ]}
      compareRows={[
        { feature: 'Meeting room', values: ['2 hours', '8 hours'] },
        { feature: 'Post address', values: [false, true] },
      ]}
    />
  )
}`,
}
