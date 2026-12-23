import type { ComponentMeta } from '../types'

export const statCard: ComponentMeta = {
  name: 'stat-card',
  title: 'Stat Card',
  description: 'A metric card with a number that counts up on enter, a sparkline that draws in, and an accessible delta badge.',
  category: 'cards',
  addedIn: '0.4.0',
  tags: ['metric card', 'kpi card', 'dashboard stat', 'counter animation', 'sparkline', 'number count up'],
  about: {
    use: 'Best for dashboards and landing pages where you want a few headline numbers to feel alive and trustworthy. Use it for single-metric cards, not for multi-column data tables. The sparkline is optional ; leave data empty when you only have the number. Add a delta when the direction of change matters to your reader.',
    how: 'The count-up runs on a rAF loop using an ease-out cubic so it decelerates into the final value. The number is kept in React state but only the final value is accessible to screen readers via an aria-label on the outer element; the visual animation is hidden from AT. The sparkline path length is computed at mount, then the CSS transition draws it in by animating stroke-dashoffset from full length to zero. Both effects pause when reduced motion is on.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen'],
  files: [{ path: 'registry/ui/stat-card.tsx', type: 'registry:ui' }],
  props: [
    { name: 'label', type: 'string', description: 'Metric name shown above the number.' },
    { name: 'value', type: 'number', description: 'The final value to count up to.' },
    { name: 'prefix', type: 'string', default: "''", description: 'Text before the number, e.g. "$".' },
    { name: 'suffix', type: 'string', default: "''", description: 'Text after the number, e.g. "%".' },
    { name: 'decimals', type: 'number', default: '0', description: 'Decimal places shown.' },
    { name: 'delta', type: 'string', description: 'Up or down delta label, e.g. "+12.3%". The sign determines colour.' },
    { name: 'data', type: 'number[]', description: 'Time-series data for the sparkline.' },
    { name: 'sparkColor', type: 'string', default: "'#3b82f6'", description: 'Sparkline colour as a CSS colour.' },
    { name: 'duration', type: 'number', default: '1200', description: 'Count-up animation duration in milliseconds.' },
  ],
  controls: [
    { type: 'text', prop: 'label', label: 'Label', default: 'Monthly revenue' },
    { type: 'range', prop: 'value', label: 'Value', min: 0, max: 1000000, step: 1000, default: 148200 },
    { type: 'text', prop: 'prefix', label: 'Prefix', default: '' },
    { type: 'text', prop: 'suffix', label: 'Suffix', default: '' },
    { type: 'range', prop: 'decimals', label: 'Decimals', min: 0, max: 3, step: 1, default: 0 },
    { type: 'text', prop: 'delta', label: 'Delta', default: '+18.4%' },
    { type: 'color', prop: 'sparkColor', label: 'Sparkline colour', default: '#3b82f6' },
    { type: 'range', prop: 'duration', label: 'Animation (ms)', min: 400, max: 3000, step: 100, default: 1200 },
  ],
  usage: `'use client'

import { StatCard } from '@/components/ui/stat-card'

export function Example() {
  return (
    <StatCard
      label="Monthly revenue"
      value={148200}
      prefix="$"
      delta="+18.4%"
      data={[82, 94, 88, 103, 97, 115, 109, 128, 133, 141, 148]}
      sparkColor="#3b82f6"
    />
  )
}`,
  related: ['animated-counter', 'border-light-card', 'bento-grid'],
}
