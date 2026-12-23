import type { ComponentMeta } from '../types'

export const floatingIconsCard: ComponentMeta = {
  name: 'floating-icons-card',
  title: 'Floating Icons Card',
  description: 'Icons drop into the card, bounce off each other and the walls, and can be grabbed and thrown with the mouse.',
  category: 'cards',
  addedIn: '0.3.0',
  tags: ['physics', 'gravity', 'draggable icons', 'bouncing balls', 'integrations section', 'tech stack'],
  about: {
    use: 'A playful way to show integrations or a tool stack on a landing page: visitors grab the logos and throw them about while reading the caption. Pass SVGs, images or emoji. Because icons pile up unpredictably and are hidden from screen readers, list important integrations in text too. Keep the count modest.',
    how: 'A small hand-written simulation handles gravity, wall bounces and circle collisions, writing transforms straight to the elements without re-rendering React. The loop sleeps once everything settles and stops off screen. Fingers can drag icons while the rest of the card still scrolls vertically; double-clicking empty space drops them again. Reduced motion starts them resting on the floor.',
  },
  playable: true,
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen'],
  files: [{ path: 'registry/ui/floating-icons-card.tsx', type: 'registry:ui' }],
  props: [
    { name: 'icons', type: "ReactNode[]", description: 'The icons that drop in. Anything that fits in a square works: SVG, an image or an emoji.' },
    { name: 'title', type: "string", default: "'All Your Tools in One Place'", description: 'Heading under the picture.' },
    { name: 'description', type: "string", default: "'Connect everything you use from a single interface. Faster, simpler, and seamless.'", description: 'Text under the heading.' },
    { name: 'iconSize', type: "number", default: "'52'", description: 'Width and height of each icon in pixels.' },
    { name: 'gravity', type: "number", default: "'1'", description: 'How strongly the icons fall, from 0 to 3. 0 makes them float where you leave them.' },
    { name: 'bounce', type: "number", default: "'0.55'", description: 'How bouncy the icons and walls are, from 0 to 0.95.' },
    { name: 'grid', type: "boolean", default: "'true'", description: 'Faint grid lines behind the icons.' },
    { name: 'tone', type: "'dark' | 'light'", default: "'dark'", description: 'Dark or light card.' },
    { name: 'width', type: "number", default: "'340'", description: 'Width of the card in pixels.' },
    { name: 'radius', type: "number", default: "'36'", description: 'Corner radius of the card in pixels.' },
    { name: 'aspect', type: "number", default: "'1.3'", description: 'Width divided by height of the picture area.' },
    { name: 'surface', type: "string", description: 'Colour of the card frame, as a hex value.' },
    { name: 'panel', type: "string", description: 'Colour of the picture area, as a hex value.' },
    { name: 'textColor', type: "string", description: 'Colour of the heading, as a hex value.' },
  ],
  controls: [
    { type: 'text', prop: 'title', label: 'Title', default: 'All Your Tools in One Place' },
    { type: 'text', prop: 'description', label: 'Description', default: 'Connect everything you use from a single interface. Faster, simpler, and seamless.' },
    { type: 'select', prop: 'tone', label: 'Tone', options: ['dark', 'light'], default: 'dark' },
    { type: 'range', prop: 'iconSize', label: 'Icon size', min: 28, max: 96, step: 2, default: 52 },
    { type: 'range', prop: 'gravity', label: 'Gravity', min: 0, max: 3, step: 0.25, default: 1 },
    { type: 'range', prop: 'bounce', label: 'Bounce', min: 0, max: 0.95, step: 0.05, default: 0.55 },
    { type: 'boolean', prop: 'grid', label: 'Grid', default: true },
    { type: 'range', prop: 'width', label: 'Width', min: 260, max: 460, step: 10, default: 340 },
    { type: 'range', prop: 'radius', label: 'Card radius', min: 0, max: 56, step: 2, default: 36 },
    { type: 'range', prop: 'aspect', label: 'Picture shape', min: 0.8, max: 1.8, step: 0.05, default: 1.3 },
    { type: 'color', prop: 'surface', label: 'Frame colour', default: '' },
    { type: 'color', prop: 'panel', label: 'Picture colour', default: '' },
    { type: 'color', prop: 'textColor', label: 'Heading colour', default: '' },
  ],
  snippet: { attributes: 'icons={[<OneIcon />, <TwoIcon />, <ThreeIcon />]}' },
  usage: `import { FloatingIconsCard } from '@/components/ui/floating-icons-card'

const icons = [
  <svg key="circle" viewBox="0 0 24 24" width="28" height="28" fill="currentColor">
    <circle cx="12" cy="12" r="9" />
  </svg>,
  <svg key="square" viewBox="0 0 24 24" width="28" height="28" fill="currentColor">
    <rect x="4" y="4" width="16" height="16" rx="3" />
  </svg>,
  <svg key="triangle" viewBox="0 0 24 24" width="28" height="28" fill="currentColor">
    <path d="M12 3 22 20H2z" />
  </svg>,
]

export function Example() {
  return <FloatingIconsCard icons={icons} title="All Your Tools in One Place" />
}`,
  related: ['gpu-pod-card', 'halftone-card'],
}
