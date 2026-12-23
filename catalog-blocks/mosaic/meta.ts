import type { BlockMeta } from '../types'

export const mosaic: BlockMeta = {
  name: 'mosaic',
  title: 'Mosaic',
  description: 'A first screen of drifting photos that stream together into a word or number at the press of a button.',
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen', 'use-raf-loop'],
  files: [{ path: 'registry/blocks/mosaic.tsx', type: 'registry:component' }],
  addedIn: '0.3.0',
  tags: ['photo mosaic', 'images form text', 'anniversary page', 'image particles', 'word made of photos', 'intro animation'],
  about: {
    use: 'Celebrates a number or short word built from many pictures: an anniversary, a team of hundreds, a year in review. Supply a few dozen photos for variety and keep the word to two or three characters so the outline reads. To present individual works with titles and links, use Stillwater instead.',
    how: 'Canvas 2D draws pre-blurred copies of your images as drifting tiles, then moves them along outlines traced from the word when the button is pressed. The pointer loosens the formation. It costs one drawImage per tile each frame and stops off screen. Touch works for both, and reduced motion draws still frames and forms at once.',
  },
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
