import type { ComponentMeta } from '../types'

export const orbitMenu: ComponentMeta = {
  name: 'orbit-menu',
  title: 'Orbit Menu',
  description: 'A round button whose destinations spring out around it on an arc.',
  category: 'navigation',
  addedIn: '0.3.0',
  tags: ['radial menu', 'floating action button', 'circular menu', 'fab', 'speed dial', 'quick actions'],
  about: {
    use: 'A thumb-friendly launcher for four or five actions that do not warrant a permanent toolbar: compose, upload and share in a mobile web app, or contact options on a corner of a site. Leave clear space around it for the arc. Many or text-heavy choices belong in Morph Menu or an ordinary dropdown.',
    how: 'Item positions are trigonometry on your radius and arc; Motion springs each out with a small stagger and turns the plus into a cross. Closed items are inert, so keyboard and screen readers skip them, and Escape returns focus to the button. Labels show on hover or focus, so touch users rely on icons. Reduced motion snaps.',
  },
  dependencies: ['motion'],
  registryDependencies: ['utils', 'use-motion-safe'],
  files: [{ path: 'registry/ui/orbit-menu.tsx', type: 'registry:ui' }],
  props: [
    { name: 'items', type: "{ label; icon; href?; onSelect? }[]", description: "Links have an href; buttons have onSelect." },
    { name: 'radius', type: "number", default: "104", description: "Distance from the button to each item, in pixels." },
    { name: 'arc', type: "number", default: "180", description: "How much of a circle the items spread over, in degrees." },
    { name: 'label', type: "string", default: "'Quick menu'", description: "Accessible name of the navigation." },
  ],
  controls: [
    { type: 'range', prop: 'radius', label: 'Radius', min: 72, max: 140, step: 4, default: 104 },
    { type: 'range', prop: 'arc', label: 'Arc', min: 90, max: 360, step: 15, default: 180 },
  ],
  snippet: { attributes: 'items={items}' },
  usage: `import { OrbitMenu } from '@/components/ui/orbit-menu'

const items = [{ label: 'Home', icon: '⌂', href: '/' }]

export function Example() {
  return <OrbitMenu items={items} />
}`,
  related: ['glass-dock'],
}
