import type { ComponentMeta } from '../types'

export const gravityText: ComponentMeta = {
  name: 'gravity-text',
  title: 'Gravity Text',
  description: 'Letters that let go, fall into a heap and can be picked up and thrown.',
  category: 'text',
  addedIn: '0.4.0',
  tags: ['physics', 'falling letters', '404 page', 'matter.js alternative', 'draggable', 'playful'],
  about: {
    use: 'For the pages where play is welcome: a 404, an empty state, the end of a portfolio, a launch teaser. Give it room to fall and one short phrase. It is not for a heading people need to read, since the words stop being words within a second, which is why there is always a button to put them back.',
    how: 'A small physics loop of its own: gravity, a floor, walls and round collisions between letters, on WASP’s shared frame clock. It measures each letter where it stands, then only moves transforms, and stops working once the heap has settled. Cost grows with the square of the letters, so stay under about forty. Letters can be dragged by mouse or finger. The sentence is always there for screen readers, and reduced motion leaves it standing.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen', 'wasp', 'wasp-text'],
  files: [{ path: 'registry/ui/gravity-text.tsx', type: 'registry:ui' }],
  props: [
    { name: 'text', type: 'string', description: 'The words to drop.' },
    { name: 'trigger', type: '\'view\' | \'click\'', default: '\'view\'', description: 'What sets the letters loose.' },
    { name: 'gravity', type: 'number', default: '1', description: 'Pull towards the floor.' },
    { name: 'bounce', type: 'number', default: '0.35', description: 'How much speed a letter keeps when it lands, from 0 to 0.9.' },
    { name: 'resetLabel', type: 'string', default: '\'Put it back\'', description: 'Label of the button that puts the letters back.' },
  ],
  controls: [
    { type: 'text', prop: 'text', label: 'Text', default: 'Nothing here but letters' },
    { type: 'select', prop: 'trigger', label: 'Falls', options: ['view', 'click'], default: 'view' },
    { type: 'range', prop: 'gravity', label: 'Gravity', min: 0.1, max: 3, step: 0.05, default: 1 },
    { type: 'range', prop: 'bounce', label: 'Bounce', min: 0, max: 0.85, step: 0.05, default: 0.35 },
    { type: 'range', prop: 'fontSize', label: 'Font size', min: 20, max: 96, step: 2, default: 60, demoOnly: true },
  ],
  fill: true,
  usage: `import { GravityText } from '@/components/ui/gravity-text'

export function Example() {
  return <GravityText text="Nothing here but letters" className="h-96" />
}`,
  related: ['split-flap', 'click-confetti', 'glitch-text'],
}
