import type { ComponentMeta } from '../types'

export const rollingNumber: ComponentMeta = {
  name: 'rolling-number',
  title: 'Rolling Number',
  description: 'A live number whose digits roll to their new places, with separators and currency in any locale.',
  category: 'text',
  addedIn: '0.4.0',
  tags: ['odometer', 'number ticker', 'animated number', 'currency', 'counter', 'live value'],
  about: {
    use: 'For values that keep changing in front of people: a basket total, a balance, seats left, a price that follows a slider. Rolling shows which digits moved and by how much, which a sudden swap hides. If a number only has to count up once as it scrolls into view, use Animated Counter. For whole words, use Split Flap.',
    how: 'Intl.NumberFormat writes the number, and every digit becomes a strip of ten that slides with a CSS transform. Strips are counted from the right, so the units stay the units when a number grows from 999 to 1,000. There are no timers and nothing runs between changes. The locale is fixed unless you set one, so server and browser agree. Reduced motion switches the digits without rolling.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/rolling-number.tsx', type: 'registry:ui' }],
  props: [
    { name: 'value', type: 'number', description: 'The number to show.' },
    { name: 'locale', type: 'string', default: '\'en-US\'', description: 'Locale for separators and currency.' },
    { name: 'format', type: 'Intl.NumberFormatOptions', description: 'Options for Intl.NumberFormat, such as a currency.' },
    { name: 'duration', type: 'number', default: '0.8', description: 'Seconds the digits take to roll.' },
  ],
  controls: [
    { type: 'range', prop: 'value', label: 'Value', min: 0, max: 99999, step: 1, default: 1284 },
    { type: 'range', prop: 'duration', label: 'Duration (s)', min: 0, max: 2.5, step: 0.05, default: 0.8 },
    { type: 'select', prop: 'locale', label: 'Locale', options: ['en-US', 'de-DE', 'fr-FR', 'en-IN'], default: 'en-US' },
    { type: 'select', prop: 'style', label: 'Style', options: ['decimal', 'currency', 'percent'], default: 'currency', demoOnly: true },
    { type: 'range', prop: 'fontSize', label: 'Font size', min: 24, max: 112, step: 2, default: 72, demoOnly: true },
  ],
  usage: `import { RollingNumber } from '@/components/ui/rolling-number'

export function Example() {
  return <RollingNumber value={1284.5} format={{ style: 'currency', currency: 'EUR' }} className="text-6xl font-medium" />
}`,
  related: ['animated-counter', 'split-flap', 'stat-card'],
}
