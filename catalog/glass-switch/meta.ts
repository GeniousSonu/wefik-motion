import type { ComponentMeta } from '../types'

export const glassSwitch: ComponentMeta = {
  name: 'glass-switch',
  title: 'Glass Switch',
  description: 'An on/off switch with a green rail and a knob of liquid glass. Pressed it swells; crossing it stretches out like a drop and wobbles as it lands.',
  category: 'liquid-glass',
  fill: true,
  addedIn: '0.2.0',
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
