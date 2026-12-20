import type { BlockMeta } from '../types'

export const stillwater: BlockMeta = {
  name: 'stillwater',
  title: 'Stillwater',
  description: 'A portfolio you drift through, with your work in glass orbs over a canal between white dunes.',
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen'],
  files: [{ path: 'registry/blocks/stillwater.tsx', type: 'registry:component' }],
  addedIn: '0.3.0',
  props: [
    { name: 'brand', type: 'ReactNode', default: "'Stillwater'", description: 'The name at the top.' },
    { name: 'works', type: '{ title, image?, href?, scene? }[]', default: 'five drawn places', description: "Up to sixteen. image is your own picture; scene is 'pavilion', 'lighthouse', 'orchard', 'arch' or 'cabin'." },
    { name: 'links', type: '{ label, name, href }[]', default: 'X, Behance, Instagram', description: 'Small square links at the top left.' },
    { name: 'about', type: 'string[]', default: 'two lines', description: 'The words beside the canal.' },
    { name: 'profile', type: '{ title, text }', default: 'a made-up artist', description: 'What the Profile screen says.' },
    { name: 'contact', type: 'string', default: "'Tell me what you want to see'", description: 'The line above your email.' },
    { name: 'email', type: 'string', default: "'hello@stillwater.example'", description: 'Shown and copied on the Contact screen.' },
    { name: 'serif', type: 'string', default: "'Bodoni MT'", description: 'Typeface for the name and headings, as a CSS font-family.' },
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
