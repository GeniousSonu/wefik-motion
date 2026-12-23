import type { BlockMeta } from '../types'

export const dustWorks: BlockMeta = {
  name: 'dust-works',
  title: 'Dust Works',
  description: 'A hold-to-enter first screen where your work stands as sculptures of grains in a rainy stone hall.',
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen'],
  files: [{ path: 'registry/blocks/dust-works.tsx', type: 'registry:component' }],
  addedIn: '0.3.0',
  tags: ['webgl hero', 'particle sculpture', 'hold to enter', 'portfolio intro', '3d landing page', 'point cloud'],
  about: {
    use: 'An opening screen for an artist, installation studio or creative technologist with a handful of projects to present as exhibits. The gate asks visitors for a deliberate hold, which suits an experience and hurts a shop or SaaS page. Stillwater is the brighter portfolio; Spindle sells a product.',
    how: 'Raw WebGL draws a stone hall, rain and grain sculptures, with no 3D library. Hold the button or Space to enter, then change project by wheel, sideways swipe or arrow keys. It is GPU heavy and pauses off screen and in hidden tabs. Without WebGL the gate is skipped. Reduced motion enters immediately and calms the scene.',
  },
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
