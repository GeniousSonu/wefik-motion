import type { ComponentMeta } from '../types'

export const magneticButton: ComponentMeta = {
  name: 'magnetic-button',
  title: 'Magnetic Button',
  description: 'A button that leans towards the pointer as it comes close, then springs back.',
  category: 'buttons',
  addedIn: '0.1.0',
  dependencies: ['motion'],
  registryDependencies: ['utils', 'use-motion-safe', 'use-fine-pointer', 'springs'],
  files: [{ path: 'registry/ui/magnetic-button.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Button label.' },
    { name: 'strength', type: 'number', default: '0.35', description: 'Share of the pointer distance the button travels.' },
    { name: 'radius', type: 'number', default: '120', description: 'Distance from the centre, in pixels, at which the pull starts.' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Turns off both clicking and the pull.' },
    { name: 'className', type: 'string', description: 'Extra Tailwind classes. Later classes override the defaults.' },
    { name: 'variant', type: "'solid' | 'outline' | 'ghost'", default: "'solid'", description: 'How the button is filled.' },
    { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Overall size of the button.' },
  ],
  controls: [
    { type: 'text', prop: 'children', label: 'Label', default: 'Hover near me' },
    { type: 'range', prop: 'strength', label: 'Strength', min: 0, max: 1, step: 0.05, default: 0.35 },
    { type: 'range', prop: 'radius', label: 'Radius', min: 40, max: 240, step: 10, default: 120 },
    { type: 'boolean', prop: 'disabled', label: 'Disabled', default: false },
    { type: 'select', prop: 'variant', label: 'Style', options: ['solid', 'outline', 'ghost'], default: 'solid' },
    { type: 'select', prop: 'size', label: 'Size', options: ['sm', 'md', 'lg'], default: 'md' },
  ],
  usage: `'use client'

import { MagneticButton } from '@/components/ui/magnetic-button'

export function Example() {
  return <MagneticButton onClick={() => console.log('clicked')}>Get started</MagneticButton>
}`,
  related: ['liquid-metal-button', 'push-button'],
}
