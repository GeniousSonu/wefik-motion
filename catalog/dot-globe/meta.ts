import type { ComponentMeta } from '../types'

export const dotGlobe: ComponentMeta = {
  name: 'dot-globe',
  title: 'Dot Globe',
  description: 'A globe of evenly spread dots with marked places and lights travelling between them, which you can spin.',
  category: 'three-d',
  addedIn: '0.4.0',
  tags: ['globe', 'world map', 'canvas globe', 'locations', 'routes', 'three.js alternative'],
  about: {
    use: 'For saying "we are in many places" or "this goes from here to there": offices, shipping routes, where visitors came from. The dots carry no coastlines, so it gives an impression and not directions. Keep it to a dozen places. When the exact location matters, use a real map and list the addresses.',
    how: 'It is drawn on a 2D canvas, about a thousand dots placed with a golden-angle spiral so they do not crowd at the poles. Places are given as latitude and longitude, and routes follow the great circle between them. It can be dragged and thrown, follows the page’s theme, and stops drawing when it is off screen. Give it a label that says what it shows. Reduced motion stops the turning and the lights.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-on-screen', 'wasp'],
  files: [{ path: 'registry/ui/dot-globe.tsx', type: 'registry:ui' }],
  props: [
    { name: 'places', type: 'Place[]', description: 'Places to mark, each [latitude, longitude].' },
    { name: 'routes', type: '[Place, Place][]', description: 'Pairs of places joined by an arc.' },
    { name: 'dots', type: 'number', default: '1100', description: 'How many dots make the globe.' },
    { name: 'dotSize', type: 'number', default: '1.5', description: 'Radius of a dot at the front, in pixels.' },
    { name: 'speed', type: 'number', default: '9', description: 'Degrees a second.' },
    { name: 'tilt', type: 'number', default: '18', description: 'Degrees the globe leans towards you.' },
    { name: 'start', type: 'number', default: '10', description: 'Longitude that faces you at first.' },
    { name: 'color', type: 'string', description: 'Colour of the dots, as a CSS colour.' },
    { name: 'accent', type: 'string', default: '\'#e4572e\'', description: 'Colour of the marks and routes.' },
    { name: 'label', type: 'string', default: '\'Globe\'', description: 'What it shows, for screen readers.' },
  ],
  controls: [
    { type: 'range', prop: 'dots', label: 'Dots', min: 200, max: 2600, step: 50, default: 1100 },
    { type: 'range', prop: 'dotSize', label: 'Dot size', min: 0.5, max: 4, step: 0.1, default: 1.5 },
    { type: 'range', prop: 'speed', label: 'Speed (deg/s)', min: -40, max: 40, step: 1, default: 9 },
    { type: 'range', prop: 'tilt', label: 'Tilt (deg)', min: -40, max: 50, step: 1, default: 18 },
    { type: 'color', prop: 'color', label: 'Dots', default: '' },
    { type: 'color', prop: 'accent', label: 'Accent', default: '#e4572e' },
  ],
  usage: `import { DotGlobe } from '@/components/ui/dot-globe'

export function Example() {
  return <DotGlobe label="Ships between Lisbon and Dakar" places={[[38.7, -9.1], [14.7, -17.5]]} routes={[[[38.7, -9.1], [14.7, -17.5]]]} />
}`,
  related: ['string-planet', 'particle-rays', 'logo-marquee'],
}
