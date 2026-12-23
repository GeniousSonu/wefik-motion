import type { ComponentMeta } from '../types'

export const sheenButton: ComponentMeta = {
  name: 'sheen-button',
  title: 'Sheen Button',
  description: 'A solid button with a band of light that sweeps across it, on a loop or when you arrive.',
  category: 'buttons',
  addedIn: '0.3.0',
  tags: ['shine effect', 'shimmer button', 'light sweep', 'glossy', 'attention cta', 'hover shine'],
  about: {
    use: 'When a buy or subscribe button should catch the eye but stay a normal solid button, this is the modest choice: checkout summaries, newsletter boxes, app store prompts. Set mode to hover if a repeating glint would nag someone filling in a form beside it. For a shine on words and not on a control, look at Shimmer Text.',
    how: 'A skewed gradient strip, one third of the width, is translated across by a CSS keyframe, either on a timed loop with a pause or once per hover. Text colour is picked black or white from the fill you pass. Nothing runs in JavaScript apart from injecting the styles. With reduced motion the strip is hidden, and touch users see the loop mode normally.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/sheen-button.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Button label.' },
    { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Overall size of the button.' },
    { name: 'shape', type: "'pill' | 'rounded' | 'square'", default: "'rounded'", description: 'Corner style.' },
    { name: 'color', type: 'string', description: 'Fill colour, as a hex value. Black on light pages and white on dark ones when left out.' },
    { name: 'mode', type: "'loop' | 'hover'", default: "'loop'", description: 'Sweep the shine across on a loop, or once each time the pointer arrives.' },
    { name: 'speed', type: 'number', default: "3", description: 'Seconds for one pass of the loop, including the pause.' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Blocks clicks and dims the button.' },
  ],
  controls: [
    { type: 'text', prop: 'children', label: 'Label', default: 'Upgrade' },
    { type: 'select', prop: 'size', label: 'Size', options: ['sm', 'md', 'lg'], default: 'md' },
    { type: 'select', prop: 'shape', label: 'Shape', options: ['pill', 'rounded', 'square'], default: 'rounded' },
    { type: 'color', prop: 'color', label: 'Colour', default: '' },
    { type: 'select', prop: 'mode', label: 'Shine', options: ['loop', 'hover'], default: 'loop' },
    { type: 'range', prop: 'speed', label: 'Loop time (s)', min: 1, max: 8, step: 0.5, default: 3 },
    { type: 'boolean', prop: 'disabled', label: 'Disabled', default: false },
  ],
  usage: `'use client'

import { SheenButton } from '@/components/ui/sheen-button'

export function Example() {
  return <SheenButton onClick={() => console.log('clicked')}>Upgrade</SheenButton>
}`,
  related: ['orbit-button', 'roll-button', 'push-button'],
}
