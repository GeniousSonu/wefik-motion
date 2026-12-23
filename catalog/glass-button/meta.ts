import type { ComponentMeta } from '../types'

export const glassButton: ComponentMeta = {
  name: 'glass-button',
  title: 'Glass Button',
  description: 'A button of liquid glass. It bends what is behind it, catches the light where the pointer is, squashes like a drop when pressed and wobbles back.',
  category: 'liquid-glass',
  fill: true,
  addedIn: '0.2.0',
  tags: ['liquid glass', 'frosted button', 'glassmorphism', 'refraction', 'translucent cta', 'apple style button'],
  about: {
    use: 'Use over photos, video or gradients: play on a film hero, Add to bag on a product shot, floating map controls. On a flat background it reads as a faint grey pill and loses emphasis, so pick a solid option like Sheen Button there. Put only a few on one screen.',
    how: 'A native button wraps Glass Surface, which bends the backdrop with an SVG displacement filter in Chromium and falls back to blur in other browsers, or solid colour under reduced transparency. Pressing squashes it, mouse hover lifts it slightly, and a glint tracks a fine pointer. Reduced motion keeps its shape.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'glass-surface', 'use-motion-safe'],
  files: [{ path: 'registry/ui/glass-button.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Button label.' },
    { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Padding and text size.' },
    { name: 'shape', type: "'rounded' | 'pill'", default: "'pill'", description: 'Rounded corners or a full pill.' },
    { name: 'refract', type: 'boolean', default: 'true', description: 'Bend what is behind the button like a lens, where the browser allows. Off keeps it frosted.' },
    { name: 'theme', type: "'auto' | 'light' | 'dark'", default: "'auto'", description: "The glass colours: follow the page's theme, or stay light or dark." },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Blocks clicks and dims the button.' },
  ],
  controls: [
    { type: 'select', prop: 'size', label: 'Size', options: ['sm', 'md', 'lg'], default: 'md' },
    { type: 'boolean', prop: 'refract', label: 'Lens', default: true },
    { type: 'select', prop: 'shape', label: 'Shape', options: ['rounded', 'pill'], default: 'pill' },
    { type: 'select', prop: 'theme', label: 'Theme', options: ['auto', 'light', 'dark'], default: 'auto' },
    { type: 'boolean', prop: 'disabled', label: 'Disabled', default: false },
  ],
  snippet: { children: 'Save changes' },
  usage: `'use client'

import { GlassButton } from '@/components/ui/glass-button'

export function Example() {
  return <GlassButton onClick={() => console.log('saved')}>Save changes</GlassButton>
}`,
  related: ['glass-card', 'push-button'],
}
