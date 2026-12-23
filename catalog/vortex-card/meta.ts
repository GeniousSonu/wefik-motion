import type { ComponentMeta } from '../types'

export const vortexCard: ComponentMeta = {
  name: 'vortex-card',
  title: 'Vortex Card',
  description: 'A dark card with a hot glow rising from below and a funnel of fine lines. Glossy orbs carrying icons drift in from the edges and fall into it, and the panel with the words leans towards the pointer.',
  category: 'cards',
  addedIn: '0.3.0',
  tags: ['dark feature card', 'orbiting icons', 'funnel animation', 'glow card', '3d tilt', 'bento grid'],
  about: {
    use: 'Suited to a bento grid or a feature section making a point about things flowing into one place, such as habits in a journalling app, data sources in an analytics product or tools in an automation service. It is large and dark by design, so it sits poorly among light, compact cards.',
    how: 'Glow and funnel are gradients and static SVG; up to six orbs fall on CSS keyframes, each circled by small sparks. A pointermove listener tilts the text panel only for mouse users. Animations pause off screen and in hidden tabs, and reduced motion holds them paused and stops the tilt. Touch devices see the fall without any lean.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen'],
  files: [{ path: 'registry/ui/vortex-card.tsx', type: 'registry:ui' }],
  props: [
    { name: 'tag', type: 'ReactNode', default: "'04. Habit'", description: 'A small label above the heading.' },
    { name: 'title', type: 'ReactNode', description: 'The heading.' },
    { name: 'description', type: 'ReactNode', description: 'Text under the heading. Words wrapped in <strong> are lit up.' },
    { name: 'icons', type: 'ReactNode[]', description: 'What rides inside the orbs, up to six. Plain shapes when left out.' },
    { name: 'glowColor', type: 'string', default: "'#c13f1f'", description: 'Colour of the glow and the orbs, as a hex value.' },
    { name: 'backgroundColor', type: 'string', default: "'#1e1e1e'", description: 'Colour of the card, as a hex value.' },
    { name: 'width', type: 'number', default: '420', description: 'Width of the card in pixels. Everything inside scales with it.' },
    { name: 'cycle', type: 'number', default: '24', description: 'Seconds for the whole round of orbs to fall in.' },
    { name: 'tilt', type: 'boolean', default: 'true', description: 'The panel leans towards the pointer.' },
  ],
  controls: [
    { type: 'text', prop: 'tag', label: 'Tag', default: '04. Habit' },
    { type: 'color', prop: 'glowColor', label: 'Glow', default: '#c13f1f' },
    { type: 'color', prop: 'backgroundColor', label: 'Card', default: '#1e1e1e' },
    { type: 'range', prop: 'width', label: 'Width', min: 300, max: 520, step: 10, default: 420 },
    { type: 'range', prop: 'cycle', label: 'Cycle (s)', min: 8, max: 40, step: 1, default: 24 },
    { type: 'boolean', prop: 'tilt', label: 'Tilt', default: true },
  ],
  usage: `import { VortexCard } from '@/components/ui/vortex-card'

export function Example() {
  return (
    <VortexCard
      tag="04. Habit"
      title="Ship First, Polish Later"
      description={<>A finished draft teaches you more than <strong>a perfect plan</strong>.</>}
    />
  )
}`,
  related: ['floating-icons-card', 'gpu-pod-card', 'halftone-card'],
}
