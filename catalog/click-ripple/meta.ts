import type { ComponentMeta } from '../types'

export const clickRipple: ComponentMeta = {
  name: 'click-ripple',
  title: 'Click Ripple',
  description: 'Rings spread out from every click like a stone dropped in water.',
  category: 'cursor',
  addedIn: '0.3.0',
  tags: ['tap effect', 'water ripple', 'click feedback', 'material ripple', 'touch feedback', 'pointer down'],
  about: {
    use: 'Gives a surface a sense of having been touched: a signature pad area, a large tile on a kiosk screen, a map-like canvas in a demo. Wrap the region you want and put content inside. Opaque children hide the rings, so it suits transparent or light content. For celebration, choose Click Confetti.',
    how: 'On each pointer press it appends a few bordered circles to a clipped layer behind the children and scales them with the Web Animations API, removing each when it finishes. Nothing runs between clicks and React does not re-render. Touch and pen trigger it like the left mouse button. Reduced motion disables the rings entirely.',
  },
  playable: true,
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe'],
  files: [{ path: 'registry/ui/click-ripple.tsx', type: 'registry:ui' }],
  props: [
    { name: 'size', type: 'number', default: '120', description: 'Diameter the rings grow to, in pixels.' },
    { name: 'duration', type: 'number', default: '700', description: 'How long a click animates, in milliseconds.' },
    { name: 'rings', type: 'number', default: '2', description: 'How many rings each click sends out.' },
    { name: 'color', type: 'string', description: 'Any CSS colour. The surrounding text colour when left out.' },
  ],
  controls: [
    { type: 'range', prop: 'size', label: 'Ring size', min: 40, max: 300, step: 10, default: 120 },
    { type: 'range', prop: 'duration', label: 'Duration (ms)', min: 200, max: 2000, step: 50, default: 700 },
    { type: 'range', prop: 'rings', label: 'Rings', min: 1, max: 5, step: 1, default: 2 },
    { type: 'color', prop: 'color', label: 'Colour', default: '' },
  ],
  usage: `import { ClickRipple } from '@/components/ui/click-ripple'

export function Example() {
  return (
    <ClickRipple className="grid h-64 place-items-center rounded-2xl border">
      Click anywhere
    </ClickRipple>
  )
}`,
  related: ['click-burst', 'click-confetti', 'click-float'],
}
