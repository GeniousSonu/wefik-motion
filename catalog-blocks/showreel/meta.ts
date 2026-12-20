import type { BlockMeta } from '../types'

export const showreel: BlockMeta = {
  name: 'showreel',
  title: 'Showreel',
  description: 'A first screen whose headline opens to show a reel, which grows to fill the page as you scroll.',
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen'],
  files: [{ path: 'registry/blocks/showreel.tsx', type: 'registry:component' }],
  addedIn: '0.3.0',
  props: [
    { name: 'media', type: 'string[]', default: 'required', description: 'Videos (.mp4, .webm) or pictures. The reel in the headline cuts between them.' },
    { name: 'brand', type: 'ReactNode', default: "'Loud Harbour'", description: 'The name at the top left.' },
    { name: 'links', type: '{ label, href }[]', default: 'Films, Studio, Services, Jobs, Say hello', description: 'Links at the top. They are hidden on a phone.' },
    { name: 'action', type: '{ label, href } | null', default: "'Tell us about it'", description: 'The button at the top and at the end.' },
    { name: 'first', type: '[ReactNode, ReactNode]', default: "['No more', 'quiet launches.']", description: 'The first headline line: an upright part, then one that tips into italic.' },
    { name: 'second', type: '[ReactNode, ReactNode]', default: "['Make', 'some noise']", description: 'The second line: an italic part, then an upright one. The reel opens between them.' },
    { name: 'note', type: 'ReactNode', default: "'A film and brand studio in Lisbon, Leeds and Oslo.'", description: 'The line along the bottom of the first screen.' },
    { name: 'intro', type: '{ title, text }', default: "'Three things, done properly'", description: 'The heading and sentence over the services.' },
    { name: 'services', type: '{ title, text, note?, image? }[]', default: 'Films, Campaigns, Identity', description: 'The columns under the intro.' },
    { name: 'ending', type: '{ title, text }', default: "'Got something worth shouting about?'", description: 'The sign-off under the services.' },
    { name: 'footer', type: 'ReactNode[]', default: 'address, email', description: 'The parts of the last line.' },
    { name: 'font', type: 'string', default: "'Big Shoulders', Impact", description: 'Typeface for the big words, as a CSS font-family. A tall, heavy, narrow one suits it.' },
  ],
  usage: `import { Showreel } from '@/components/showreel'

export function Example() {
  return (
    <Showreel
      media={['/reel/one.mp4', '/reel/two.mp4', '/reel/three.jpg']}
      brand="Acme"
      first={['So long,', 'slow sites.']}
      second={['Hello', 'Acme']}
    />
  )
}`,
}
