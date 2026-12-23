import type { BlockMeta } from '../types'

export const heroSplit: BlockMeta = {
  name: 'hero-split',
  title: 'Hero Split',
  description: 'A first screen with the headline on one side and a slowly turning globe of places and routes on the other.',
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'dot-globe'],
  files: [{ path: 'registry/blocks/hero-split.tsx', type: 'registry:component' }],
  addedIn: '0.4.0',
  tags: ['hero', 'split layout', 'particles', 'canvas', 'landing hero', 'interactive background'],
  about: {
    use: 'For anything that happens between places: shipping, travel, a network of offices, an event on tour. The globe carries the idea, so keep the words short. If geography has nothing to do with what you offer, choose another opening; a globe that means nothing is decoration.',
    how: 'The text and the globe share a two-column grid that stacks on phones. The globe is the DotGlobe component, drawn on a canvas and turned by hand or by itself; it rests while off screen. The text rises in with CSS keyframes. With reduced motion the text is simply there and the globe stands still.',
  },
  props: [
    { name: 'eyebrow', type: 'string', default: '\'Cargo under sail\'', description: 'Short label above the headline.' },
    { name: 'lines', type: 'string[]', description: 'Array of headline lines.' },
    { name: 'body', type: 'string', default: '\'Firth and Forth carries coffee, wine and rum between nine ports on wind alone. Slower than a container ship, and a good deal quieter.\'', description: 'Supporting paragraph.' },
    { name: 'primary', type: 'Action', description: 'Primary CTA button.' },
    { name: 'secondary', type: 'Action', description: 'Secondary CTA button.' },
    { name: 'brand', type: 'string', default: '\'Firth & Forth\'', description: 'Brand name shown at top left.' },
    { name: 'font', type: 'string', default: '\'system-ui, sans-serif\'', description: 'Typeface.' },
  ],
  usage: `import { HeroSplit } from '@/components/hero-split'

export function Example() {
  return (
    <HeroSplit
      brand="Northline"
      eyebrow="Night trains"
      lines={['Fall asleep in Oslo,', 'wake up in Berlin.']}
      body="Eleven routes, real beds and breakfast before you arrive."
      primary={{ label: 'Find a route', href: '/routes' }}
      secondary={{ label: 'See the cabins', href: '/cabins' }}
    />
  )
}`,
}
