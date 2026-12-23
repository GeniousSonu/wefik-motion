import type { ComponentMeta } from '../types'

export const chromeButton: ComponentMeta = {
  name: 'chrome-button',
  title: 'Chrome Button',
  description: 'A dark pill rimmed with flowing chrome that speeds up on hover and ripples where you click.',
  category: 'buttons',
  addedIn: '0.3.0',
  tags: ['metal border', 'shader button', 'click ripple', 'dark pill', '3d button', 'icon button'],
  about: {
    use: 'A good fit for a dark landing page where the main action should look like a physical, polished object, for example Get Started under a headline, or a round sparkle button opening an assistant panel. On light interfaces or in long forms, a plain Sheen Button or Orbit Button is quieter and far cheaper to render.',
    how: 'The rim is the liquid metal fragment shader from @paper-design/shaders, mounted in WebGL under a black plate, with three stacked layers in CSS 3D for the press. Hovering raises the flow speed, a click bursts it and draws a radial ripple. Under reduced motion the metal is frozen and no ripple appears. If WebGL fails, the dark pill and its shadow remain.',
  },
  dependencies: ['@paper-design/shaders'],
  registryDependencies: ['utils', 'use-motion-safe'],
  files: [{ path: 'registry/ui/chrome-button.tsx', type: 'registry:ui' }],
  props: [
    { name: 'label', type: 'string', default: "'Get Started'", description: 'Button label; also the accessible name of the icon version.' },
    { name: 'viewMode', type: "'text' | 'icon'", default: "'text'", description: 'A text label or a sparkle icon.' },
    { name: 'textColor', type: 'string', default: "'#8a8a8a'", description: 'Colour of the label and icon.' },
    { name: 'speed', type: 'number', default: '0.6', description: 'How fast the metal flows at rest. Hovering and clicking speed it up; 0 holds it still.' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Blocks clicks and dims the button.' },
    { name: 'onClick', type: '(event) => void', description: 'Called when the button is clicked.' },
  ],
  controls: [
    { type: 'text', prop: 'label', label: 'Label', default: 'Get Started' },
    { type: 'select', prop: 'viewMode', label: 'View', options: ['text', 'icon'], default: 'text' },
    { type: 'color', prop: 'textColor', label: 'Text colour', default: '#8a8a8a' },
    { type: 'range', prop: 'speed', label: 'Speed', min: 0, max: 2, step: 0.1, default: 0.6 },
    { type: 'boolean', prop: 'disabled', label: 'Disabled', default: false },
  ],
  usage: `'use client'

import { ChromeButton } from '@/components/ui/chrome-button'

export function Example() {
  return <ChromeButton label="Get Started" onClick={() => console.log('clicked')} />
}`,
  related: ['liquid-metal-button', 'push-button', 'magnetic-button'],
}
