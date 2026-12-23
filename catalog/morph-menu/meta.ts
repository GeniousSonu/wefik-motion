import type { ComponentMeta } from '../types'

export const morphMenu: ComponentMeta = {
  name: 'morph-menu',
  title: 'Morph Menu',
  description: 'A header menu with one panel that slides and resizes from heading to heading.',
  category: 'navigation',
  addedIn: '0.3.0',
  tags: ['mega menu', 'dropdown navigation', 'header menu', 'stripe style nav', 'hover panel', 'flyout'],
  about: {
    use: 'Built for a marketing site header with a few headings, each opening several links with a line of description: Product, Resources, Company. The shared panel makes moving between headings feel like one menu. A single flat list of pages does not need it, and on a phone you will likely want a separate drawer.',
    how: 'Motion springs one panel to the hovered heading\'s centre, clamped inside the nav, and animates its height to the measured list. Buttons carry aria-expanded, Escape closes and returns focus, and leaving or blurring dismisses it. On touch a tap opens and a second tap shuts. Reduced motion places everything instantly. It animates height and width, so it triggers layout.',
  },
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
