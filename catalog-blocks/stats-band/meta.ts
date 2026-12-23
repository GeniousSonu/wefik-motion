import type { BlockMeta } from '../types'

export const statsBand: BlockMeta = {
  name: 'stats-band',
  title: 'Stats Band',
  description: 'A dark band of a few large numbers that count up once when they come into view.',
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'animated-counter'],
  files: [{ path: 'registry/blocks/stats-band.tsx', type: 'registry:component' }],
  addedIn: '0.4.0',
  tags: ['stats', 'numbers', 'metrics', 'counter', 'animated counter', 'social proof'],
  about: {
    use: 'For three or four numbers you can prove, between two longer sections. The ones in the preview are invented. A number nobody can picture needs its label to do the work: say of what, and since when.',
    how: 'Each number is an AnimatedCounter, which starts when it is seen and runs once. The final value is what screen readers get. The cells fit themselves to the width, four across on a laptop and one under another on a phone. With reduced motion the numbers are shown at once.',
  },
  props: [
    { name: 'heading', type: 'React.ReactNode', default: '\'Millbrook Bike Co-op by the numbers\'', description: 'Section headline.' },
    { name: 'stats', type: 'Stat[]', description: 'Array of stats to display.' },
    { name: 'duration', type: 'number', default: '1.4', description: 'Animation duration in seconds.' },
  ],
  usage: `import { StatsBand } from '@/components/stats-band'

export function Example() {
  return (
    <StatsBand
      heading="The library last year"
      stats={[
        { value: 48210, label: 'Books lent' },
        { value: 96, suffix: '%', label: 'Came back on time' },
        { value: 7, label: 'Branches' },
      ]}
    />
  )
}`,
}
