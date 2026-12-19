import type { ComponentMeta } from '../types'

export const morphMenu: ComponentMeta = {
  name: 'morph-menu',
  title: 'Morph Menu',
  description: 'A header menu with one panel that slides and resizes from heading to heading.',
  category: 'navigation',
  addedIn: '0.3.0',
  dependencies: ['motion'],
  registryDependencies: ['utils', 'use-motion-safe'],
  files: [{ path: 'registry/ui/morph-menu.tsx', type: 'registry:ui' }],
  props: [
    { name: 'items', type: "{ label; links: { label; description?; href }[] }[]", description: "The headings and the links under each." },
    { name: 'panelWidth', type: "number", default: "300", description: "Width of the panel in pixels." },
    { name: 'label', type: "string", default: "'Main'", description: "Accessible name of the navigation." },
  ],
  controls: [
    { type: 'range', prop: 'panelWidth', label: 'Panel width', min: 220, max: 420, step: 10, default: 300 },
  ],
  snippet: { attributes: 'items={items}' },
  usage: `import { MorphMenu } from '@/components/ui/morph-menu'

const items = [{ label: 'Product', links: [{ label: 'Features', description: 'What it does', href: '/features' }] }]

export function Example() {
  return <MorphMenu items={items} />
}`,
  related: ['orbit-menu'],
}
