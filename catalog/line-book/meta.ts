import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const lineBook: ComponentMeta = {
  name: 'line-book',
  title: 'Line Book',
  description: 'An open book. Move across it and the pages leaf over one after another.',
  category: 'line-animation',
  addedIn: '0.3.0',
  tags: ['page turn', 'flipping book', 'reading', 'documentation illustration', 'leafing', 'isometric book'],
  about: {
    use: 'Belongs beside reading matter: a documentation landing page, a publisher\'s site, a course catalogue, the empty state of a bookmarks list. The pages are blank line art, so it frames content without holding any. For choosing among named sections, Line Index gives each one a link.',
    how: 'Horizontal position decides how many leaves lie on each side; the pages bow as they turn and follow one another with a staggered delay. Redrawn as SVG paths only while turning. When nobody is near it flips back and forth, a swipe or arrow keys leaf through, and with reduced motion pages change sides at once.',
  },
  playable: true,
  fill: true,
  dependencies: [],
  registryDependencies: ['line-figure', 'iso'],
  files: [{ path: 'registry/ui/line-book.tsx', type: 'registry:ui' }],
  props: lineFigureProps,
  controls: lineFigureControls('Delay between pages'),
  presets: [
    { name: 'Ink', values: {} },
    { name: 'Lime', values: { accent: '#65a30d' } },
    { name: 'Violet', values: { accent: '#7c3aed', color: '#8b7fb8' } },
    { name: 'Strong', values: { intensity: 1 } },
  ],
  usage: `import { LineBook } from '@/components/ui/line-book'

export function Example() {
  return <LineBook className="max-w-xl" />
}`,
  related: ['line-rack'],
}
