import type { ComponentMeta } from '../types'

export const animatedCounter: ComponentMeta = {
  name: 'animated-counter',
  title: 'Animated Counter',
  description: 'A number counts up when it scrolls into view, formatted for any locale.',
  category: 'text',
  addedIn: '0.1.0',
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen', 'use-raf-loop'],
  files: [{ path: 'registry/ui/animated-counter.tsx', type: 'registry:ui' }],
  props: [
    { name: 'value', type: 'number', description: 'Number to count to.' },
    { name: 'from', type: 'number', default: '0', description: 'Where the first count starts.' },
    { name: 'duration', type: 'number', default: '1.2', description: 'Seconds.' },
    { name: 'suffix', type: 'string', description: 'Text after the number, such as +.' },
    { name: 'prefix', type: 'string', default: "''", description: 'Text before the number.' },
    { name: 'locale', type: 'string', default: "'en-US'", description: 'Number formatting locale.' },
    { name: 'decimals', type: 'number', default: '0', description: 'Digits after the point. Left out, it follows the value.' },
    { name: 'format', type: 'Intl.NumberFormatOptions', description: 'Extra formatting options.' },
  ],
  controls: [
    { type: 'range', prop: 'value', label: 'Value', min: 0, max: 100000, step: 500, default: 10000 },
    { type: 'range', prop: 'duration', label: 'Duration (s)', min: 0.2, max: 4, step: 0.2, default: 1.2 },
    { type: 'text', prop: 'suffix', label: 'Suffix', default: '+' },
    { type: 'select', prop: 'locale', label: 'Locale', options: ['en-US', 'en-IN', 'de-DE'], default: 'en-US' },
    { type: 'range', prop: 'from', label: 'Start at', min: 0, max: 5000, step: 100, default: 0 },
    { type: 'text', prop: 'prefix', label: 'Prefix', default: '' },
    { type: 'range', prop: 'decimals', label: 'Decimals', min: 0, max: 3, step: 1, default: 0 },
    { type: 'range', prop: 'fontSize', label: 'Font size', min: 24, max: 120, step: 2, default: 72, demoOnly: true },
    { type: 'color', prop: 'textColor', label: 'Text colour', default: '#65a30d', demoOnly: true },
  ],
  usage: `import { AnimatedCounter } from '@/components/ui/animated-counter'

export function Example() {
  return <AnimatedCounter value={10000} suffix="+" />
}`,
  related: ['text-scramble'],
}
