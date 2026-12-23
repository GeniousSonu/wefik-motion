import type { BlockMeta } from '../types'

export const quotesSection: BlockMeta = {
  name: 'quotes-section',
  title: 'Quotes Section',
  description: 'A heading over a wall of quotes that drifts slowly upwards and fades at its edges.',
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'quote-wall'],
  files: [{ path: 'registry/blocks/quotes-section.tsx', type: 'registry:component' }],
  addedIn: '0.4.0',
  tags: ['testimonials', 'quotes', 'social proof', 'reviews', 'masonry', 'trust'],
  about: {
    use: 'For many short quotes from real customers, with their permission. The people in the preview are invented, so replace all of them before you publish. With three good quotes, set them large and still instead.',
    how: 'The QuoteWall component deals the quotes over columns that move at slightly different speeds, and shows fewer columns when there is no room for them. A column stops under the mouse and with keyboard focus, and the wall rests off screen. With reduced motion it stands still and can be scrolled by hand.',
  },
  props: [
    { name: 'heading', type: 'React.ReactNode', default: '"What people say about Ovington\'s"', description: 'Section headline.' },
    { name: 'quotes', type: 'SectionQuote[]', description: 'Array of testimonials.' },
    { name: 'columns', type: '2 | 3', default: '3', description: 'Columns in the wall.' },
    { name: 'wallHeight', type: 'number', default: '380', description: 'Visible height of the wall in pixels.' },
  ],
  usage: `import { QuotesSection } from '@/components/quotes-section'

export function Example() {
  return (
    <QuotesSection
      heading="What our walkers say"
      quotes={[
        { text: 'We got lost twice and it was the best day of the year.', author: 'A walker', role: 'Coast path' },
        { text: 'The map in the back is worth the price alone.', author: 'A reader', role: 'Second edition' },
      ]}
    />
  )
}`,
}
