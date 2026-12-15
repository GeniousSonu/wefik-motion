import type { ComponentMeta } from '../types'

export const liquidMetalButton: ComponentMeta = {
  name: 'liquid-metal-button',
  title: 'Liquid Metal Button',
  description: 'A button whose surface flows like molten chrome, with a gradient where WebGL is unavailable.',
  category: 'buttons',
  addedIn: '0.1.0',
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen', 'use-shader-canvas', 'shader'],
  files: [{ path: 'registry/ui/liquid-metal-button.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Button label.' },
    { name: 'speed', type: 'number', default: '1', description: 'Flow speed; 0 holds a still frame.' },
    { name: 'distortion', type: 'number', default: '0.5', description: 'How much the surface warps, 0 to 1.' },
    { name: 'tint', type: 'string', default: "'#c9d1d9'", description: 'Colour of the metal, as a hex value.' },
    { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Overall size of the button.' },
  ],
  controls: [
    { type: 'text', prop: 'children', label: 'Label', default: 'Liquid metal' },
    { type: 'range', prop: 'speed', label: 'Speed', min: 0, max: 3, step: 0.25, default: 1 },
    { type: 'range', prop: 'distortion', label: 'Distortion', min: 0, max: 1, step: 0.05, default: 0.5 },
    { type: 'color', prop: 'tint', label: 'Tint', default: '#c9d1d9' },
    { type: 'select', prop: 'size', label: 'Size', options: ['sm', 'md', 'lg'], default: 'md' },
  ],
  usage: `import { LiquidMetalButton } from '@/components/ui/liquid-metal-button'

export function Example() {
  return <LiquidMetalButton tint="#a3e635">Launch</LiquidMetalButton>
}`,
  related: ['magnetic-button', 'push-button'],
}
