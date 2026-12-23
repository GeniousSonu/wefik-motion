import type { ComponentMeta } from '../types'

export const textScramble: ComponentMeta = {
  name: 'text-scramble',
  title: 'Text Scramble',
  description: 'Random characters settle into your words, left to right.',
  category: 'text',
  addedIn: '0.1.0',
  tags: ['decode effect', 'hacker text', 'random characters', 'matrix reveal', 'cipher', 'terminal'],
  about: {
    use: 'Good for short, technical strings that should look as if they are being resolved: a product codename in a hero, section labels on a security company\'s site, navigation words that decode on hover. Long paragraphs become unreadable noise. When the words themselves should stay legible while arriving, use Character Reveal instead.',
    how: 'A requestAnimationFrame loop replaces everything to the right of the progress point with random picks from your character pool until it reaches the end, splitting by grapheme so emoji survive. The DOM text updates each frame only while running, then the loop stops. Screen readers get the real string. On touch the hover trigger fires on tap; reduced motion shows the finished text.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen', 'use-raf-loop'],
  files: [{ path: 'registry/ui/text-scramble.tsx', type: 'registry:ui' }],
  props: [
    { name: 'text', type: 'string', description: 'The words to show.' },
    { name: 'duration', type: 'number', default: '900', description: 'Length of the effect in milliseconds.' },
    { name: 'trigger', type: "'view' | 'hover'", default: "'view'", description: 'What starts it.' },
    { name: 'characters', type: 'string', default: "'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&'", description: 'Pool the random characters are drawn from.' },
    { name: 'as', type: 'ElementType', default: "'span'", description: 'Element to render.' },
  ],
  controls: [
    { type: 'text', prop: 'text', label: 'Text', default: 'Motion that unfolds' },
    { type: 'range', prop: 'duration', label: 'Duration (ms)', min: 200, max: 3000, step: 100, default: 900 },
    { type: 'select', prop: 'trigger', label: 'Trigger', options: ['view', 'hover'], default: 'view' },
    { type: 'text', prop: 'characters', label: 'Scramble letters', default: 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&' },
    { type: 'range', prop: 'fontSize', label: 'Font size', min: 24, max: 96, step: 2, default: 24, demoOnly: true },
    { type: 'color', prop: 'textColor', label: 'Text colour', default: '', demoOnly: true },
  ],
  usage: `import { TextScramble } from '@/components/ui/text-scramble'

export function Example() {
  return <TextScramble as="h2" text="Access granted" />
}`,
  related: ['character-reveal', 'animated-counter'],
}
