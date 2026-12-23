import type { ComponentMeta } from '../types'

export const circularText: ComponentMeta = {
  name: 'circular-text',
  title: 'Circular Text',
  description: 'Words on a turning ring, evenly spaced from end to end, with room for something in the middle.',
  category: 'text',
  addedIn: '0.4.0',
  tags: ['rotating text', 'text on a circle', 'badge', 'stamp', 'textpath', 'spinning text'],
  about: {
    use: 'For a badge or a stamp: a seal over the corner of a photo, a scroll hint with an arrow in the middle, a maker’s mark in a footer. Between twenty and forty-five characters fill a ring well. Repeat a short phrase with a dot between rather than stretching it. It is decoration, so never put the only copy of something important on it.',
    how: 'The text is a single run on an SVG path, stretched to the length of the circle, so spacing stays even and joined scripts such as Arabic keep their shape. A CSS animation turns it, on the compositor, and pauses when it is off screen or under the mouse. Screen readers hear the phrase once. Reduced motion holds the ring still.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-on-screen'],
  files: [{ path: 'registry/ui/circular-text.tsx', type: 'registry:ui' }],
  props: [
    { name: 'text', type: 'string', description: 'The words around the ring. They are spread to meet end to end.' },
    { name: 'size', type: 'number', default: '180', description: 'Width of the ring in pixels.' },
    { name: 'fontSize', type: 'number', default: '14', description: 'Size of the letters in pixels.' },
    { name: 'duration', type: 'number', default: '14', description: 'Seconds for one turn.' },
    { name: 'direction', type: '\'clockwise\' | \'counter\'', default: '\'clockwise\'', description: 'Which way it turns.' },
    { name: 'pauseOnHover', type: 'boolean', default: 'true', description: 'Holds still under the mouse.' },
    { name: 'children', type: 'ReactNode', description: 'Shown in the middle, standing still.' },
  ],
  controls: [
    { type: 'text', prop: 'text', label: 'Text', default: 'Open for new work · From March · ' },
    { type: 'range', prop: 'size', label: 'Size', min: 100, max: 320, step: 5, default: 180 },
    { type: 'range', prop: 'fontSize', label: 'Font size', min: 8, max: 32, step: 1, default: 14 },
    { type: 'range', prop: 'duration', label: 'Turn (s)', min: 3, max: 40, step: 1, default: 14 },
    { type: 'select', prop: 'direction', label: 'Direction', options: ['clockwise', 'counter'], default: 'clockwise' },
    { type: 'boolean', prop: 'pauseOnHover', label: 'Pause on hover', default: true },
  ],
  usage: `import { CircularText } from '@/components/ui/circular-text'

export function Example() {
  return (
    <CircularText text="Open for new work · From March · ">
      <span aria-hidden="true">↓</span>
    </CircularText>
  )
}`,
  related: ['text-ticker', 'weight-text', 'orbit-button'],
}
