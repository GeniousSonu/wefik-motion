import type { BlockMeta } from '../types'

export const mosaic: BlockMeta = {
  name: 'mosaic',
  title: 'Mosaic',
  description: 'A first screen of drifting photos that stream together into a word or number at the press of a button.',
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen', 'use-raf-loop'],
  files: [{ path: 'registry/blocks/mosaic.tsx', type: 'registry:component' }],
  addedIn: '0.3.0',
  props: [
    { name: 'images', type: 'string[]', description: 'Required. Pictures the photos are cut from. A few dozen look best; fewer simply repeat.' },
    { name: 'word', type: 'string', default: "'99'", description: 'What the photos form. One to four characters read best.' },
    { name: 'start', type: 'ReactNode', default: '<><em>99</em> parts.</>', description: 'The first half of the headline. em is set in the serif.' },
    { name: 'end', type: 'ReactNode', default: '<>One <em>library.</em></>', description: 'The second half of the headline.' },
    { name: 'action', type: 'string', default: "'Step inside'", description: 'The button that forms the word.' },
    { name: 'closing', type: 'ReactNode', default: "'Behind every effect, one file. Behind every file, one command.'", description: 'A line or two under the finished word.' },
    { name: 'brand', type: 'ReactNode', description: 'A name at the top. Left out when not given.' },
    { name: 'font', type: 'string', default: "'Instrument Serif', serif", description: 'Typeface of the word and of em, as a CSS font-family.' },
  ],
  usage: `import { Mosaic } from '@/components/mosaic'

const photos = ['/photos/one.jpg', '/photos/two.jpg', '/photos/three.jpg']

export function Example() {
  return <Mosaic images={photos} word="20" start="Twenty years." end="No shortcuts." />
}`,
}
