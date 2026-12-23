import type { ComponentMeta } from '../types'

export const letterButton: ComponentMeta = {
  name: 'letter-button',
  title: 'Letter Button',
  description: 'A button whose letters roll over one by one, into the same words or different ones.',
  category: 'buttons',
  addedIn: '0.4.0',
  tags: ['letter animation', 'stagger', 'roll text', 'character animation', 'hover text', 'split text button'],
  about: {
    use: 'For the main link of a playful or editorial site, where a colour change would feel flat. A second label lets the button answer the pointer: Explore becomes Go on, then. Keep both labels short and the meaning the same, because touch screens and screen readers only ever get the first one. For form buttons, Status Button is more use.',
    how: 'Both labels sit in one CSS grid cell that is as wide as the wider of them, each letter with its own transition delay. The first set slides up and out as the second slides in. It is CSS only, with nothing listening. Keyboard focus rolls the letters as well as hover does. On touch nothing happens, and reduced motion swaps the words at once.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/letter-button.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'string', description: 'The label.' },
    { name: 'hoverLabel', type: 'string', description: 'What the letters change into. The same words again when left out.' },
    { name: 'stagger', type: 'number', default: '22', description: 'Milliseconds between one letter and the next.' },
    { name: 'duration', type: 'number', default: '380', description: 'Milliseconds each letter takes.' },
    { name: 'from', type: '\'start\' | \'center\' | \'end\'', default: '\'start\'', description: 'Which letter goes first.' },
    { name: 'size', type: '\'sm\' | \'md\' | \'lg\'', default: '\'md\'', description: 'Size of the button.' },
    { name: 'theme', type: '\'solid\' | \'outline\' | \'ghost\'', default: '\'solid\'', description: 'Look of the button.' },
  ],
  controls: [
    { type: 'text', prop: 'children', label: 'Label', default: 'See the work' },
    { type: 'text', prop: 'hoverLabel', label: 'Hover label', default: 'Go on, then' },
    { type: 'range', prop: 'stagger', label: 'Stagger (ms)', min: 0, max: 80, step: 1, default: 22 },
    { type: 'range', prop: 'duration', label: 'Duration (ms)', min: 100, max: 1000, step: 10, default: 380 },
    { type: 'select', prop: 'from', label: 'From', options: ['start', 'center', 'end'], default: 'start' },
    { type: 'select', prop: 'size', label: 'Size', options: ['sm', 'md', 'lg'], default: 'md' },
    { type: 'select', prop: 'theme', label: 'Style', options: ['solid', 'outline', 'ghost'], default: 'solid' },
  ],
  playable: true,
  usage: `import { LetterButton } from '@/components/ui/letter-button'

export function Example() {
  return <LetterButton hoverLabel="Go on, then">See the work</LetterButton>
}`,
  related: ['roll-button', 'fill-button', 'draw-button'],
}
