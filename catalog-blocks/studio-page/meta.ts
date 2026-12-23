import type { BlockMeta } from '../types'

export const studioPage: BlockMeta = {
  name: 'studio-page',
  title: 'Architecture Studio',
  description: 'A portfolio led by its pictures: one that opens to the edges of the screen, then a row of projects that travels sideways as you scroll down.',
  kind: 'landing',
  addedIn: '0.4.0',
  tags: ['portfolio template', 'architecture website', 'agency landing page', 'horizontal scroll', 'photography portfolio'],
  about: {
    use: 'For anyone whose work is best seen large: architects, photographers, landscape designers, furniture makers. It wants four to eight strong pictures and very few words. The sideways row gives each project the whole screen for a moment, which suits a small body of work. With thirty projects, use a filterable grid instead and keep this opening.',
    how: 'WASP scrubs a clip path on the cover, so a framed picture opens to full bleed while the name leaves and the statement arrives. The sideways row only switches on for wide screens without reduced motion; phones get an ordinary column of the same markup. The method section is Isometric Stack. Pictures after the second load lazily. You pass the cover and the projects in.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-wasp', 'wasp', 'wasp-scroll', 'isometric-stack', 'line-reveal'],
  files: [{ path: 'registry/blocks/studio-page.tsx', type: 'registry:component' }],
  props: [
    { name: 'cover', type: '{ image: string; alt: string }', description: 'Required. The opening picture.' },
    { name: 'projects', type: 'StudioProject[]', description: 'Required. Each { title, place, year, text, image, alt }.' },
    { name: 'name', type: 'string', default: '\'Cairn\'', description: 'Name of the studio.' },
    { name: 'statement', type: 'string', description: 'One sentence, set large over the first picture.' },
    { name: 'about', type: 'string', description: 'A short paragraph about the studio.' },
    { name: 'method', type: 'StackLayer[]', description: 'How a building goes up, from the top down.' },
    { name: 'people', type: '{ name: string; role: string }[]', description: 'Who works there.' },
    { name: 'email', type: 'string', description: 'Where to write.' },
    { name: 'address', type: 'string', description: 'Where to visit.' },
  ],
  usage: `import { StudioPage } from '@/components/studio-page'

export function Example() {
  return (
    <StudioPage
      cover={{ image: '/work/cover.jpg', alt: 'The house from the road' }}
      projects={[{ title: 'Boathouse', place: 'Loch Etive', year: '2019', text: 'Oak above, granite below.', image: '/work/boathouse.jpg', alt: 'The boathouse at high water' }]}
    />
  )
}`,
}
