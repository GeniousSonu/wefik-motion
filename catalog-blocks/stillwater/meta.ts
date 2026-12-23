import type { BlockMeta } from '../types'

export const stillwater: BlockMeta = {
  name: 'stillwater',
  title: 'Stillwater',
  description: 'A portfolio you drift through, with your work in glass orbs over a canal between white dunes.',
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen'],
  files: [{ path: 'registry/blocks/stillwater.tsx', type: 'registry:component' }],
  addedIn: '0.3.0',
  tags: ['webgl portfolio', 'glass spheres', 'water reflection', '3d gallery', 'immersive hero', 'scroll through projects'],
  about: {
    use: 'For designers, photographers and architects who want up to sixteen projects explored slowly, each held in a glass ball over water. Visitors must travel to see them all, so it suits a showcase rather than a catalogue. For a darker, gated experience pick Dust Works; for simple picture transitions, Morph Gallery.',
    how: 'One WebGL renderer draws dunes, rippling water and refracting orbs; works share a single texture sheet. Wheel, drag, swipe or arrow keys travel, and opening a work shows a sheet. Sound is synthesised and off until switched on. It pauses off screen. Without WebGL the text and project list still work; reduced motion stills the water.',
  },
  props: [
    { name: 'brand', type: 'ReactNode', default: "'Stillwater'", description: 'The name at the top.' },
    { name: 'works', type: '{ title, image?, href?, scene? }[]', default: 'five drawn places', description: "Up to sixteen. image is your own picture; scene is 'pavilion', 'lighthouse', 'orchard', 'arch' or 'cabin'." },
    { name: 'links', type: '{ label, name, href }[]', default: 'X, Behance, Instagram', description: 'Small square links at the top left.' },
    { name: 'about', type: 'string[]', default: 'two lines', description: 'The words beside the canal.' },
    { name: 'profile', type: '{ title, text }', default: 'a made-up artist', description: 'What the Profile screen says.' },
    { name: 'contact', type: 'string', default: "'Tell me what you want to see'", description: 'The line above your email.' },
    { name: 'email', type: 'string', default: "'hello@stillwater.example'", description: 'Shown and copied on the Contact screen.' },
    { name: 'serif', type: 'string', description: 'Typeface for the name and headings, as a CSS font-family.' },
    { name: 'font', type: 'string', default: "'Space Grotesk'", description: 'Typeface for everything else.' },
  ],
  usage: `import { Stillwater } from '@/components/stillwater'

export function Example() {
  return (
    <Stillwater
      brand="Acme"
      email="hello@acme.com"
      works={[
        { title: 'Harbour House', image: '/work/harbour.jpg', href: '/harbour' },
        { title: 'Paper Garden', image: '/work/garden.jpg' },
      ]}
    />
  )
}`,
}
