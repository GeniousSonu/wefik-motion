import type { ComponentMeta } from '../types'

export const lanyardBadge: ComponentMeta = {
  name: 'lanyard-badge',
  title: 'Lanyard Badge',
  description: 'An ID badge hanging from two straps and a metal clip. It swings under gravity, you can grab and throw it, and a shine slides across the card as it turns.',
  category: 'cards',
  addedIn: '0.3.0',
  tags: ['id card', 'conference badge', 'rope physics', 'swinging card', 'draggable', 'event ticket'],
  about: {
    use: 'Fits event and community pages: a speaker\'s pass, a hackathon registration confirmation, the about section of a personal portfolio showing your name, role and number. It needs a tall area to hang in and draws the eye strongly, so use one per view. For a set of people use Fan Cards.',
    how: 'Two straps and a clip are chains of points solved with Verlet integration in a requestAnimationFrame loop, drawn as SVG paths with the card as an HTML element. The loop sleeps when still or out of view. Drag it by mouse or finger, or nudge with arrow keys. Reduced motion skips the opening swing, though dragging still swings it.',
  },
  playable: true,
  fill: true,
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe'],
  files: [{ path: 'registry/ui/lanyard-badge.tsx', type: 'registry:ui' }],
  props: [
    { name: 'image', type: "string", description: 'Address of the photo on the card.' },
    { name: 'alt', type: "string", default: "''", description: 'Describes the photo for people who cannot see it.' },
    { name: 'media', type: "ReactNode", description: 'Anything to show in the photo area instead of a photo, such as an SVG.' },
    { name: 'name', type: "string", default: "'Alex Rivera'", description: 'Name printed on the card.' },
    { name: 'role', type: "string", default: "'Product Designer'", description: 'Line under the name.' },
    { name: 'tag', type: "string", default: "'ID 0042'", description: 'A small label in the corner, such as an ID number.' },
    { name: 'ropeLength', type: "number", default: "'110'", description: 'Length of the straps down to the clip, in pixels.' },
    { name: 'cardWidth', type: "number", default: "'200'", description: 'Width of the card in pixels. The card is 1.5 times as tall.' },
    { name: 'spread', type: "number", default: "'70'", description: 'Half the distance between the two strap anchors at the top, in pixels.' },
    { name: 'strapWidth', type: "number", default: "'16'", description: 'Width of the straps in pixels.' },
    { name: 'gravity', type: "number", default: "'1'", description: 'How strongly the badge is pulled down, from 0.3 to 2.' },
    { name: 'damping', type: "number", default: "'1'", description: 'How quickly the swing dies down, from 0.2 to 3.' },
    { name: 'pull', type: "number", default: "'1'", description: 'How much the badge is nudged when the pointer moves over it, from 0 to 3.' },
    { name: 'radius', type: "number", default: "'14'", description: 'Corner radius of the card in pixels.' },
    { name: 'gloss', type: "number", default: "'0.5'", description: 'Strength of the shine that slides across the card as it turns, from 0 to 1.' },
    { name: 'swing', type: "boolean", default: "'true'", description: 'The badge starts with a gentle swing.' },
    { name: 'strapColor', type: "string", description: 'Colour of the straps, as a hex value.' },
    { name: 'cardColor', type: "string", description: 'Colour of the card, as a hex value.' },
    { name: 'clipColor', type: "string", description: 'Colour of the metal clip, as a hex value.' },
    { name: 'textColor', type: "string", description: 'Colour of the text on the card. Chosen to be readable on the card colour when left out.' },
  ],
  controls: [
    { type: 'text', prop: 'name', label: 'Name', default: 'Alex Rivera' },
    { type: 'text', prop: 'role', label: 'Role', default: 'Product Designer' },
    { type: 'text', prop: 'tag', label: 'Tag', default: 'ID 0042' },
    { type: 'range', prop: 'ropeLength', label: 'Strap length', min: 40, max: 220, step: 5, default: 110 },
    { type: 'range', prop: 'cardWidth', label: 'Card width', min: 150, max: 260, step: 5, default: 200 },
    { type: 'range', prop: 'spread', label: 'Strap spread', min: 30, max: 110, step: 5, default: 70 },
    { type: 'range', prop: 'strapWidth', label: 'Strap width', min: 8, max: 28, step: 1, default: 16 },
    { type: 'range', prop: 'gravity', label: 'Gravity', min: 0.3, max: 2, step: 0.1, default: 1 },
    { type: 'range', prop: 'damping', label: 'Damping', min: 0.2, max: 3, step: 0.1, default: 1 },
    { type: 'range', prop: 'pull', label: 'Pointer push', min: 0, max: 3, step: 0.25, default: 1 },
    { type: 'range', prop: 'radius', label: 'Card radius', min: 4, max: 32, step: 1, default: 14 },
    { type: 'range', prop: 'gloss', label: 'Gloss', min: 0, max: 1, step: 0.05, default: 0.5 },
    { type: 'boolean', prop: 'swing', label: 'Swing on load', default: true },
    { type: 'color', prop: 'strapColor', label: 'Strap colour', default: '' },
    { type: 'color', prop: 'cardColor', label: 'Card colour', default: '' },
    { type: 'color', prop: 'clipColor', label: 'Clip colour', default: '' },
    { type: 'color', prop: 'textColor', label: 'Text colour', default: '' },
  ],
  snippet: { attributes: 'image="/alex.jpg" name="Alex Rivera"' },
  usage: `import { LanyardBadge } from '@/components/ui/lanyard-badge'

export function Example() {
  return (
    <div className="h-[28rem]">
      <LanyardBadge image="/alex.jpg" alt="Alex Rivera" name="Alex Rivera" role="Product Designer" />
    </div>
  )
}`,
  related: ['fan-cards', 'floating-icons-card'],
}
