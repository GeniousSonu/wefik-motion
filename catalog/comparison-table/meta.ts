import type { ComponentMeta } from '../types'

export const comparisonTable: ComponentMeta = {
  name: 'comparison-table',
  title: 'Comparison Table',
  description: 'Feature comparison with sticky header and first column, row highlight on hover, and phone collapse to show only the featured plan.',
  category: 'layout',
  addedIn: '0.4.0',
  tags: ['feature table', 'pricing comparison', 'plan comparison', 'sticky header', 'comparison chart', 'feature matrix'],
  about: {
    use: 'Best for pricing pages or feature matrices where the reader needs to compare several options at a glance. The sticky header and first column keep context when scrolling. Use it for three to six columns; more than that rarely helps and usually overwhelms on mobile. If you only need two columns, a plain side-by-side layout is simpler.',
    how: 'The table uses sticky positioning for the header row and the first column (feature name). The featured column is highlighted with a subtle background and bold text. On viewports narrower than 540 px the non-featured, non-label columns collapse to zero width, reducing the table to a readable two-column comparison. Row hover uses a background tint gated on `(hover: hover)`.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/comparison-table.tsx', type: 'registry:ui' }],
  props: [
    { name: 'columns', type: 'ComparisonColumn[]', description: 'The plan columns. Each has a key, a label, and an optional featured flag.' },
    { name: 'rows', type: 'ComparisonRow[]', description: 'Feature rows. Each has a feature label and a values map of column key to true, false, or a string.' },
  ],
  controls: [],
  snippet: { children: `columns={columns} rows={rows}` },
  usage: `import { ComparisonTable } from '@/components/ui/comparison-table'

const columns = [
  { key: 'starter', label: 'Starter' },
  { key: 'pro', label: 'Pro', featured: true },
  { key: 'enterprise', label: 'Enterprise' },
]

const rows = [
  { feature: 'Projects', values: { starter: '1', pro: 'Unlimited', enterprise: 'Unlimited' } },
  { feature: 'API access', values: { starter: false, pro: true, enterprise: true } },
]

export function Example() {
  return <ComparisonTable columns={columns} rows={rows} />
}`,
  related: ['resizable-split', 'bento-grid', 'filter-grid'],
}
