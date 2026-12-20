import type { BlockMeta } from '../types'

export const dustWorks: BlockMeta = {
  name: 'dust-works',
  title: 'Dust Works',
  description: 'A hold-to-enter first screen where your work stands as sculptures of grains in a rainy stone hall.',
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen'],
  files: [{ path: 'registry/blocks/dust-works.tsx', type: 'registry:component' }],
  addedIn: '0.3.0',
  props: [
    { name: 'brand', type: 'ReactNode', default: "'Dust Works'", description: 'The name at the top left.' },
    { name: 'links', type: '{ label, href }[]', default: 'Work, About', description: 'Links under the name. They are hidden when the block is narrow.' },
    { name: 'projects', type: '{ name, kind?, year?, text?, href?, shape? }[]', default: 'four made-up projects', description: "The work. shape is 'knot', 'rings', 'helix' or 'block'." },
    { name: 'tagline', type: 'ReactNode', default: "'Interactive installations'", description: 'The line at the top, away from the name.' },
    { name: 'action', type: '{ label, href } | null', default: "'Get in touch'", description: 'The button at the top right.' },
    { name: 'prompt', type: 'string', default: "'Hold to enter the hall'", description: 'What the first screen asks the visitor to do.' },
    { name: 'font', type: 'string', default: "'Space Grotesk'", description: 'Typeface for the project names, as a CSS font-family.' },
    { name: 'mono', type: 'string', default: "'JetBrains Mono'", description: 'Typeface for the small labels.' },
  ],
  usage: `import { DustWorks } from '@/components/dust-works'

export function Example() {
  return (
    <DustWorks
      brand="Acme"
      projects={[
        { name: 'Atlas', kind: 'Installation', year: '2026', text: 'A map you can walk into.', href: '/atlas', shape: 'rings' },
        { name: 'Ledger', kind: 'Web', year: '2025', text: 'Ten years of accounts as one column.', shape: 'helix' },
      ]}
    />
  )
}`,
}
