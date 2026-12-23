import type { ComponentMeta } from '../types'

export const glassSwitch: ComponentMeta = {
  name: 'glass-switch',
  title: 'Glass Switch',
  description: 'An on/off switch with a green rail and a knob of liquid glass. Pressed it swells; crossing it stretches out like a drop and wobbles as it lands.',
  category: 'liquid-glass',
  fill: true,
  addedIn: '0.2.0',
  tags: ['toggle', 'ios switch', 'liquid glass toggle', 'on off control', 'checkbox switch', 'settings toggle'],
  about: {
    use: 'A larger, expressive toggle for a headline setting such as turning on a focus mode, dark theme or smart-home scene, especially over imagery. At 128 by 68 pixels it is too big for a long settings list, where a compact switch from your form library is the better fit.',
    how: 'Underneath is a native checkbox with the switch role, so labels, forms and the Space key behave normally. The knob is a Glass Surface that moves by CSS transform, swelling when pressed and stretching as it crosses with a spring-like linear() easing. Refraction needs Chromium. Reduced motion flips it without animation.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'glass-surface', 'use-motion-safe'],
  files: [{ path: 'registry/ui/glass-switch.tsx', type: 'registry:ui' }],
  props: [
    { name: 'checked', type: 'boolean', description: 'Controlled state. Pair it with onChange.' },
    { name: 'defaultChecked', type: 'boolean', default: 'false', description: 'Starting state when uncontrolled.' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Blocks input and dims the switch.' },
    { name: 'theme', type: "'auto' | 'light' | 'dark'", default: "'auto'", description: "The glass colours: follow the page's theme, or stay light or dark." },
  ],
  controls: [
    { type: 'select', prop: 'theme', label: 'Theme', options: ['auto', 'light', 'dark'], default: 'auto' },
    { type: 'boolean', prop: 'disabled', label: 'Disabled', default: false },
  ],
  snippet: { attributes: 'aria-label="Wi-Fi"' },
  usage: `import { GlassSwitch } from '@/components/ui/glass-switch'

export function Example() {
  return <GlassSwitch aria-label="Wi-Fi" defaultChecked />
}`,
  related: ['glass-slider', 'glass-button'],
}
