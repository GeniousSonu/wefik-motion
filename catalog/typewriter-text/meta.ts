import type { ComponentMeta } from '../types'

export const typewriterText: ComponentMeta = {
  name: 'typewriter-text',
  title: 'Typewriter Text',
  description: 'Text that types itself out, deletes, and moves on to the next phrase, with a blinking caret.',
  category: 'text',
  addedIn: '0.3.0',
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen'],
  files: [{ path: 'registry/ui/typewriter-text.tsx', type: 'registry:ui' }],
  props: [
    { name: 'text', type: 'string', description: 'What to type. Separate several phrases with a vertical bar and it types and deletes each in turn.' },
    { name: 'speed', type: 'number', default: "60", description: 'Milliseconds per character while typing.' },
    { name: 'deleteSpeed', type: 'number', default: "30", description: 'Milliseconds per character while deleting.' },
    { name: 'pause', type: 'number', default: "1400", description: 'Milliseconds a finished phrase stays before it is deleted.' },
    { name: 'loop', type: 'boolean', default: "true", description: 'Keep cycling, or stop on the last phrase.' },
    { name: 'cursor', type: 'boolean', default: "true", description: 'Show the blinking caret.' },
    { name: 'as', type: 'ElementType', default: "'span'", description: 'Element to render.' },
  ],
  controls: [
    { type: 'text', prop: 'text', label: 'Phrases (separate with |)', default: 'interfaces|motion that moves people|things you will want to touch' },
    { type: 'range', prop: 'speed', label: 'Type speed (ms)', min: 20, max: 200, step: 5, default: 60 },
    { type: 'range', prop: 'deleteSpeed', label: 'Delete speed (ms)', min: 10, max: 120, step: 5, default: 30 },
    { type: 'range', prop: 'pause', label: 'Pause (ms)', min: 300, max: 4000, step: 100, default: 1400 },
    { type: 'boolean', prop: 'loop', label: 'Loop', default: true },
    { type: 'boolean', prop: 'cursor', label: 'Caret', default: true },
    { type: 'range', prop: 'fontSize', label: 'Font size', min: 16, max: 96, step: 2, default: 24, demoOnly: true },
    { type: 'color', prop: 'textColor', label: 'Text colour', default: '', demoOnly: true },
  ],
  usage: `import { TypewriterText } from '@/components/ui/typewriter-text'

export function Example() {
  return <TypewriterText as="h2" text="Design that moves|Code that ships" />
}`,
  related: ['text-scramble', 'character-reveal', 'word-rotate'],
}
