import type { ComponentMeta } from '../types'

export const liquidMetalButton: ComponentMeta = {
  name: 'liquid-metal-button',
  title: 'Liquid Metal Button',
  description: 'A button whose surface flows like molten chrome, with a gradient where WebGL is unavailable.',
  category: 'buttons',
  addedIn: '0.1.0',
  tags: ['molten chrome', 'webgl button', 'shader', 'animated gradient', 'premium cta', 'mercury'],
  about: {
    use: 'Reach for it when one button should carry a lot of visual weight, such as Upgrade on a pricing table or the entry point of a game or music launch page. Each instance opens its own WebGL context, so never use it for rows of actions. Chrome Button gives a similar metal look confined to a slim rim.',
    how: 'A small fragment shader warps sine bands across a canvas behind the label, with a darker plate keeping the text legible. It redraws only while on screen and pauses in hidden tabs. Without WebGL a CSS linear gradient of your tint shows instead. Reduced motion or a speed of 0 draws a single still frame. Touch behaves like a mouse, as nothing depends on hover.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen', 'use-shader-canvas', 'shader'],
  files: [{ path: 'registry/ui/liquid-metal-button.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Button label.' },
    { name: 'speed', type: 'number', default: '1', description: 'Flow speed; 0 holds a still frame.' },
    { name: 'distortion', type: 'number', default: '0.5', description: 'How much the surface warps, 0 to 1.' },
    { name: 'tint', type: 'string', default: "'#c9d1d9'", description: 'Colour of the metal, as a hex value.' },
    { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Overall size of the button.' },
    { name: 'shape', type: "'pill' | 'rounded' | 'square'", default: "'pill'", description: 'Corner style.' },
    { name: 'textColor', type: 'string', default: "'#ffffff'", description: 'Label colour.' },
    { name: 'plate', type: 'number', default: '0.55', description: 'How dark the plate behind the label is, 0 to 1.' },
    { name: 'plateSize', type: 'number', default: '1', description: 'Size of the plate behind the label: 1 is the default, 2 is twice as roomy, 0 hugs the text.' },
  ],
  controls: [
    { type: 'text', prop: 'children', label: 'Label', default: 'Liquid metal' },
    { type: 'range', prop: 'speed', label: 'Speed', min: 0, max: 3, step: 0.25, default: 1 },
    { type: 'range', prop: 'distortion', label: 'Distortion', min: 0, max: 1, step: 0.05, default: 0.5 },
    { type: 'color', prop: 'tint', label: 'Tint', default: '#c9d1d9' },
    { type: 'select', prop: 'size', label: 'Size', options: ['sm', 'md', 'lg'], default: 'md' },
    { type: 'select', prop: 'shape', label: 'Shape', options: ['pill', 'rounded', 'square'], default: 'pill' },
    { type: 'color', prop: 'textColor', label: 'Text colour', default: '#ffffff' },
    { type: 'range', prop: 'plate', label: 'Label plate', min: 0, max: 0.9, step: 0.05, default: 0.55 },
    { type: 'range', prop: 'plateSize', label: 'Plate size', min: 0, max: 3, step: 0.1, default: 1 },
  ],
  usage: `import { LiquidMetalButton } from '@/components/ui/liquid-metal-button'

export function Example() {
  return <LiquidMetalButton tint="#93c5fd">Launch</LiquidMetalButton>
}`,
  related: ['magnetic-button', 'push-button'],
}
