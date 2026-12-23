import type { ComponentMeta } from '../types'

export const magneticButton: ComponentMeta = {
  name: 'magnetic-button',
  title: 'Magnetic Button',
  description: 'A button that leans towards the pointer as it comes close, then springs back.',
  category: 'buttons',
  addedIn: '0.1.0',
  tags: ['hover attraction', 'cursor follow', 'sticky cta', 'spring', 'pointer pull', 'interactive hero'],
  about: {
    use: 'Suits the single action you want noticed on a sparse screen: the Start free trial button in a hero, or a contact link at the foot of a portfolio. Keep it away from toolbars and dense forms, where neighbouring buttons that drift make aiming harder. If you only want feedback under the pointer, Spotlight Button stays put and lights up instead.',
    how: 'A pointermove listener on the window measures the distance to the button\'s resting centre; inside radius, the button travels that offset multiplied by strength, eased by a Motion spring. Installs with motion and two media-query hooks. No canvas, though every instance adds its own listener. Touch devices, disabled buttons and reduced motion leave it completely still.',
  },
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
    { name: 'shape', type: "'pill' | 'rounded' | 'square'", default: "'pill'", description: 'Corner style.' },
    { name: 'color', type: 'string', description: 'Fill, border or tint colour, as a hex value. Black or white when left out.' },
    { name: 'textColor', type: 'string', description: 'Label colour. Chosen for contrast with color when left out.' },
    { name: 'shadow', type: "'none' | 'soft' | 'strong'", default: "'none'", description: 'Drop shadow under the button.' },
    { name: 'weight', type: "'normal' | 'medium' | 'semibold' | 'bold'", default: "'medium'", description: 'Label weight.' },
  ],
  controls: [
    { type: 'text', prop: 'children', label: 'Label', default: 'Book a table' },
    { type: 'range', prop: 'strength', label: 'Strength', min: 0, max: 1, step: 0.05, default: 0.35 },
    { type: 'range', prop: 'radius', label: 'Radius', min: 40, max: 240, step: 10, default: 120 },
    { type: 'boolean', prop: 'disabled', label: 'Disabled', default: false },
    { type: 'select', prop: 'variant', label: 'Style', options: ['solid', 'outline', 'ghost'], default: 'solid' },
    { type: 'select', prop: 'size', label: 'Size', options: ['sm', 'md', 'lg'], default: 'md' },
    { type: 'select', prop: 'shape', label: 'Shape', options: ['pill', 'rounded', 'square'], default: 'pill' },
    { type: 'color', prop: 'color', label: 'Colour', default: '' },
    { type: 'color', prop: 'textColor', label: 'Text colour', default: '' },
    { type: 'select', prop: 'shadow', label: 'Shadow', options: ['none', 'soft', 'strong'], default: 'none' },
    { type: 'select', prop: 'weight', label: 'Weight', options: ['normal', 'medium', 'semibold', 'bold'], default: 'medium' },
  ],
  usage: `'use client'

import { MagneticButton } from '@/components/ui/magnetic-button'

export function Example() {
  return <MagneticButton onClick={() => console.log('clicked')}>Get started</MagneticButton>
}`,
  related: ['liquid-metal-button', 'push-button'],
}
