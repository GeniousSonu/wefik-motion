import type { BlockMeta } from '../types'

export const ctaBanner: BlockMeta = {
  name: 'cta-banner',
  title: 'CTA Banner',
  description: 'A full-width closing section: one line, a sentence under it and a row of links, over a darkened photograph.',
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe'],
  files: [{ path: 'registry/blocks/cta-banner.tsx', type: 'registry:component' }],
  addedIn: '0.4.0',
  tags: ['cta', 'call to action', 'banner', 'footer cta', 'closing section', 'sign up'],
  about: {
    use: 'At the end of a page, when somebody has read enough to decide. The first link is the one you hope for and is drawn solid; the rest are quieter. If you have more than two, ask whether the page has made up its mind.',
    how: 'Everything is one centred column over a photograph from your public folder, held at low opacity so the text stays readable. The actions are plain links, so they work before any script has loaded. The parts rise in with CSS keyframes, and with reduced motion they are simply there.',
  },
  props: [
    { name: 'heading', type: 'string', default: '\'Your next walk is waiting.\'', description: 'The main headline.' },
    { name: 'body', type: 'string', default: '\'Footpath Press publishes hand-drawn walking guides for routes the OS map does not tell you about. Paperback, digital and gift editions.\'', description: 'Short supporting sentence.' },
    { name: 'actions', type: 'Action[]', description: 'All call-to-action buttons.' },
  ],
  usage: `import { CtaBanner } from '@/components/cta-banner'

export function Example() {
  return (
    <CtaBanner
      heading="The kettle is on."
      body="Come and see the studio any Thursday after four."
      actions={[
        { label: 'Book a visit', href: '/visit' },
        { label: 'How to find us', href: '/map' },
      ]}
    />
  )
}`,
}
