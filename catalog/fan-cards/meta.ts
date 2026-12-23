import type { ComponentMeta } from '../types'

export const fanCards: ComponentMeta = {
  name: 'fan-cards',
  title: 'Fan Cards',
  description: 'A neat pile of cards that fans out when the pointer comes over it. The card under the pointer straightens, lifts and turns dark. On a narrow screen it squeezes, then becomes a stack you tap through.',
  category: 'cards',
  addedIn: '0.3.0',
  tags: ['card stack', 'team cards', 'fan out', 'testimonial cards', 'swipe deck', 'hover expand'],
  about: {
    use: 'Shows a handful of people or items in little space: the founding team, advisers, a few testimonials with a connect link each. Around five cards reads best, since each needs a visible edge to aim at. Long lists belong in a normal grid, and a single portrait with a reveal is better served by Halftone Card.',
    how: 'Positions are CSS variables computed in React and eased by transitions. A ResizeObserver narrows the spread to fit the container and switches to a tap-through stack when cards would overlap too much. Touch opens the fan with a tap and raises a card with another. Keyboard focus works too. Reduced motion removes the transitions.',
  },
  playable: true,
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/fan-cards.tsx', type: 'registry:ui' }],
  props: [
    { name: 'items', type: "FanCardItem[]", description: 'The cards, in order: name, role, bio, and an optional avatar and link. Three to seven look best in a fan.' },
    { name: 'layout', type: "'fan' | 'stack'", default: "'fan'", description: 'A fan that spreads when the pointer is over it, or a tidy stack that you click through.' },
    { name: 'responsive', type: "boolean", default: "'true'", description: 'On a narrow screen the fan squeezes to fit, and becomes a stack when there is no room left.' },
    { name: 'pile', type: "number", default: "'10'", description: 'How far apart the cards sit while the fan is closed, in pixels.' },
    { name: 'defaultActive', type: "number", default: "'2'", description: 'The card that starts raised, counting from 0. -1 raises none until the pointer is over one.' },
    { name: 'cardWidth', type: "number", default: "'230'", description: 'Width of one card in pixels.' },
    { name: 'spread', type: "number", default: "'150'", description: 'Distance between neighbouring cards in a fan, in pixels.' },
    { name: 'tilt', type: "number", default: "'6'", description: 'Turn of each card away from the middle, in degrees.' },
    { name: 'arc', type: "number", default: "'12'", description: 'How far the outer cards of a fan sag, in pixels.' },
    { name: 'lift', type: "number", default: "'14'", description: 'How far the raised card rises, in pixels.' },
    { name: 'radius', type: "number", default: "'24'", description: 'Corner radius of the cards in pixels.' },
    { name: 'showArrow', type: "boolean", default: "'true'", description: 'Show the round arrow, and the label on the raised card.' },
    { name: 'connectLabel', type: "string", default: "'Connect'", description: 'Text on the raised card button.' },
    { name: 'surface', type: "string", description: 'Colour of the resting cards, as a hex value.' },
    { name: 'activeSurface', type: "string", description: 'Colour of the raised card, as a hex value.' },
    { name: 'textColor', type: "string", description: 'Text colour on the resting cards.' },
    { name: 'activeTextColor', type: "string", description: 'Text colour on the raised card.' },
  ],
  controls: [
    { type: 'select', prop: 'layout', label: 'Layout', options: ['fan', 'stack'], default: 'fan' },
    { type: 'boolean', prop: 'responsive', label: 'Fit small screens', default: true },
    { type: 'range', prop: 'pile', label: 'Closed spacing', min: 0, max: 30, step: 1, default: 10 },
    { type: 'range', prop: 'defaultActive', label: 'Raised card', min: -1, max: 4, step: 1, default: 2 },
    { type: 'range', prop: 'cardWidth', label: 'Card width', min: 170, max: 300, step: 10, default: 230 },
    { type: 'range', prop: 'spread', label: 'Spread', min: 60, max: 220, step: 5, default: 150 },
    { type: 'range', prop: 'tilt', label: 'Tilt', min: 0, max: 14, step: 0.5, default: 6 },
    { type: 'range', prop: 'arc', label: 'Sag', min: 0, max: 30, step: 1, default: 12 },
    { type: 'range', prop: 'lift', label: 'Lift', min: 0, max: 40, step: 2, default: 14 },
    { type: 'range', prop: 'radius', label: 'Card radius', min: 6, max: 40, step: 2, default: 24 },
    { type: 'boolean', prop: 'showArrow', label: 'Arrow', default: true },
    { type: 'text', prop: 'connectLabel', label: 'Button label', default: 'Connect' },
    { type: 'color', prop: 'surface', label: 'Card colour', default: '' },
    { type: 'color', prop: 'activeSurface', label: 'Raised card colour', default: '' },
    { type: 'color', prop: 'textColor', label: 'Text colour', default: '' },
    { type: 'color', prop: 'activeTextColor', label: 'Raised text colour', default: '' },
  ],
  snippet: { attributes: 'items={team}' },
  usage: `import { FanCards } from '@/components/ui/fan-cards'

const team = [
  { name: 'Sara Novak', role: 'Growth', bio: 'Data-driven and curious in equal measure.' },
  { name: 'Mia Chen', role: 'Head of Design', bio: 'Turns complex problems into intuitive interfaces.' },
  { name: 'Alex Rivera', role: 'Founder & CEO', bio: 'Obsessed with craft and product quality.' },
]

export function Example() {
  return <FanCards items={team} defaultActive={1} />
}`,
  related: ['floating-icons-card', 'gpu-pod-card'],
}
