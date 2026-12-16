import type { ComponentMeta } from '../types'

export const glassSegmented: ComponentMeta = {
  name: 'glass-segmented',
  title: 'Glass Segmented Control',
  description: 'A row of choices with one liquid glass pill that slides to the one you pick.',
  category: 'inputs',
  addedIn: '0.2.0',
  dependencies: [],
  registryDependencies: ['utils', 'glass-surface', 'use-motion-safe'],
  files: [{ path: 'registry/ui/glass-segmented.tsx', type: 'registry:ui' }],
  props: [
    { name: 'options', type: '{ value: string; label: ReactNode }[]', description: 'The choices, in order.' },
    { name: 'label', type: 'string', description: 'Accessible name of the group.' },
    { name: 'value', type: 'string', description: 'Controlled selection. Pair it with onValueChange.' },
    { name: 'defaultValue', type: 'string', description: 'Starting selection when uncontrolled. Defaults to the first option.' },
    { name: 'onValueChange', type: '(value: string) => void', description: 'Called with the chosen value.' },
    { name: 'name', type: 'string', description: 'Form field name shared by the radios.' },
    { name: 'theme', type: "'auto' | 'light' | 'dark'", default: "'auto'", description: "The glass colours: follow the page's theme, or stay light or dark." },
  ],
  controls: [{ type: 'select', prop: 'theme', label: 'Theme', options: ['auto', 'light', 'dark'], default: 'auto' }],
  snippet: { attributes: 'label="Range" options={options}' },
  usage: `import { GlassSegmented } from '@/components/ui/glass-segmented'

const options = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
]

export function Example() {
  return <GlassSegmented label="Range" options={options} />
}`,
  related: ['glass-switch', 'glass-slider', 'glass-button'],
}
