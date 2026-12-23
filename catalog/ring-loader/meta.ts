import type { ComponentMeta } from '../types'

export const ringLoader: ComponentMeta = {
  name: 'ring-loader',
  title: 'Ring Loader',
  description: 'A comet ring that spins until the work is done, or fills up to a percentage you give it.',
  category: 'loaders',
  addedIn: '0.3.0',
  tags: ['spinner', 'progress ring', 'circular progress', 'percentage', 'determinate', 'upload progress'],
  about: {
    use: 'This is the everyday choice. Leave value out while a request is pending, then pass 0 to 100 for file uploads, exports or profile completion and it becomes a labelled progress bar. It suits buttons, table rows and dialogs alike. When you want the wait itself to be a visual moment, Gooey Loader or Cube Loader do that.',
    how: 'Both modes are masked conic gradients: two comets turning on CSS animations when indeterminate, or a fill whose angle is a registered custom property so changes glide over 0.6 seconds. It takes the progressbar role with aria values when a number is given. It pauses off screen, and reduced motion stops the spin and the transition.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-on-screen'],
  files: [{ path: 'registry/ui/ring-loader.tsx', type: 'registry:ui' }],
  props: [
    { name: 'size', type: 'number', default: '88', description: 'Width and height in pixels.' },
    { name: 'color', type: 'string', description: 'Colour of the ring, as a hex value. The surrounding text colour when left out.' },
    { name: 'speed', type: 'number', default: '1', description: '1 is the default pace; 2 is twice as fast.' },
    { name: 'thickness', type: 'number', default: '4', description: 'Thickness of the ring in pixels.' },
    { name: 'value', type: 'number', description: 'Progress from 0 to 100. Leave it out for a ring that spins until the work is done.' },
    { name: 'showValue', type: 'boolean', default: 'true', description: 'Write the percentage in the middle of a ring that has a value.' },
    { name: 'label', type: 'string', default: "'Loading'", description: 'What a screen reader says.' },
  ],
  controls: [
    { type: 'range', prop: 'size', label: 'Size', min: 24, max: 160, step: 4, default: 88 },
    { type: 'color', prop: 'color', label: 'Colour', default: '' },
    { type: 'range', prop: 'speed', label: 'Speed', min: 0.25, max: 3, step: 0.25, default: 1 },
    { type: 'range', prop: 'thickness', label: 'Thickness', min: 2, max: 12, step: 1, default: 4 },
    { type: 'boolean', prop: 'progress', label: 'Show progress', default: false, demoOnly: true },
  ],
  usage: `import { RingLoader } from '@/components/ui/ring-loader'

export function Example() {
  return <RingLoader label="Saving your work" />
}`,
  related: ['radar-loader', 'gooey-loader', 'helix-loader'],
}
