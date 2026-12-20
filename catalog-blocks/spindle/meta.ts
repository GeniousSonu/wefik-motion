import type { BlockMeta } from '../types'

export const spindle: BlockMeta = {
  name: 'spindle',
  title: 'Spindle',
  description: 'A first screen where loose threads of light run through a loom and leave it as one beam.',
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen', 'use-raf-loop'],
  files: [{ path: 'registry/blocks/spindle.tsx', type: 'registry:component' }],
  addedIn: '0.3.0',
  props: [
    { name: 'brand', type: 'ReactNode', default: "'Spindle'", description: 'The name at the top left, beside the mark.' },
    { name: 'links', type: '{ label, href }[]', default: 'Product, How it works, Docs, Sign in', description: 'Links at the top right. On a phone every other one is hidden.' },
    { name: 'lines', type: 'ReactNode[]', default: "['Many threads in.', 'One signal out.']", description: 'The headline, in parts. The first is bright, the rest quieter; on a wide screen they share a line.' },
    { name: 'text', type: 'ReactNode', default: "'Spindle weaves your team’s scattered updates into one feed.'", description: 'The sentence under the headline.' },
    { name: 'primary', type: '{ label, href } | null', default: "'Start weaving'", description: 'The filled button. Pointing at it sends a surge through the loom.' },
    { name: 'secondary', type: '{ label, href } | null', default: "'See how it works'", description: 'The outlined button.' },
    { name: 'font', type: 'string', default: "'Sora', system-ui", description: 'Typeface, as a CSS font-family.' },
  ],
  usage: `import { Spindle } from '@/components/spindle'

export function Example() {
  return (
    <Spindle
      brand="Acme"
      lines={['Every order in.', 'One queue out.']}
      primary={{ label: 'Start free', href: '/signup' }}
    />
  )
}`,
}
