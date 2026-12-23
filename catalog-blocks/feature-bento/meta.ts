import type { BlockMeta } from '../types'

export const featureBento: BlockMeta = {
  name: 'feature-bento',
  title: 'Feature Bento',
  description: 'What you offer in a grid of uneven cells, each with a photograph, a label, a title and a sentence or two.',
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen', 'bento-grid'],
  files: [{ path: 'registry/blocks/feature-bento.tsx', type: 'registry:component' }],
  addedIn: '0.4.0',
  tags: ['features', 'bento grid', 'capabilities', 'product features', 'grid layout', 'illustrations'],
  about: {
    use: 'For four to six things that are not equally important: give the main one the large cell and the rest the small ones. Use photographs of the real thing. For a plain list of equal features, a simple grid is easier to read.',
    how: 'The BentoGrid component places the cells in twelve columns; colSpan and rowSpan on each feature set its size, and on phones they stack in the order given. In a tall cell the photograph grows to fill the space, so no cell is left half empty. Images load as they come near the view.',
  },
  props: [
    { name: 'eyebrow', type: 'string', default: '\'The Fix Collective\'', description: 'Section eyebrow label.' },
    { name: 'heading', type: 'React.ReactNode', default: '\'Everything your broken thing needs.\'', description: 'Section headline.' },
    { name: 'features', type: 'FeatureCell[]', description: 'Feature cells.' },
  ],
  usage: `import { FeatureBento } from '@/components/feature-bento'

export function Example() {
  return (
    <FeatureBento
      eyebrow="The boatyard"
      heading="Everything a wooden boat asks for."
      features={[
        { label: 'Hull', title: 'Planking and caulking', description: 'We steam and fit oak and larch on site.', image: '/hull.jpg', colSpan: 7, rowSpan: 2 },
        { label: 'Rig', title: 'Masts and spars', description: 'Made to the old drawings, or to yours.', image: '/rig.jpg', colSpan: 5 },
        { label: 'Winter', title: 'Dry storage', description: 'Under a roof, aired every week.', image: '/shed.jpg', colSpan: 5 },
      ]}
    />
  )
}`,
}
