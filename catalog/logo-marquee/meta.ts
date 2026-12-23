import type { ComponentMeta } from '../types'

export const logoMarquee: ComponentMeta = {
  name: 'logo-marquee',
  title: 'Logo Marquee',
  description: 'Two rows of wordmarks scrolling in opposite directions with an edge fade. Pauses on hover or focus.',
  category: 'layout',
  addedIn: '0.4.0',
  tags: ['logo strip', 'brand logos', 'marquee', 'scrolling logos', 'ticker', 'infinite scroll', 'social proof'],
  about: {
    use: 'A lightweight social-proof strip for landing pages or feature sections. Add it below a hero or above a testimonial to reinforce credibility without taking up much vertical space. All logos used here are invented wordmarks; replace them with your own SVGs or images. If you have fewer than six logos, the loop looks too sparse ; pad with more brands or use a static grid instead.',
    how: 'Each row contains two copies of its logo list. The CSS animation moves the container by -50%, which brings the second copy into view just as the first exits, creating a seamless loop. The two rows travel in opposite directions. Hover and focus pause the animation via animation-play-state. The edge fade is a linear-gradient mask applied to the outer container. Reduced motion stops the animation entirely and shows the logos in a simple flex row.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen'],
  files: [{ path: 'registry/ui/logo-marquee.tsx', type: 'registry:ui' }],
  props: [
    { name: 'items', type: 'LogoItem[]', description: 'The logos. Each item has a name (string or ReactNode).' },
    { name: 'rows', type: '1 | 2', default: '2', description: 'Whether to show one or two rows. The second row runs in reverse.' },
    { name: 'logoHeight', type: 'number', default: '48', description: 'Height of each logo slot in pixels.' },
    { name: 'duration', type: 'number', default: '28', description: 'Animation duration in seconds for the first row.' },
    { name: 'pauseOnHover', type: 'boolean', default: 'true', description: 'Whether to pause the marquee when the pointer hovers.' },
  ],
  controls: [
    { type: 'select', prop: 'rows', label: 'Rows', options: ['1', '2'], default: '2' },
    { type: 'range', prop: 'duration', label: 'Duration (s)', min: 10, max: 60, step: 5, default: 28 },
    { type: 'boolean', prop: 'pauseOnHover', label: 'Pause on hover', default: true },
  ],
  playable: true,
  snippet: { children: `items={items}` },
  usage: `import { LogoMarquee } from '@/components/ui/logo-marquee'

const items = [
  { name: 'Acme' },
  { name: 'Prism' },
  { name: 'Meridian' },
]

export function Example() {
  return <LogoMarquee items={items} rows={2} />
}`,
  related: ['quote-wall', 'bento-grid', 'timeline-list'],
}
