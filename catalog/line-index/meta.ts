import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const lineIndex: ComponentMeta = {
  name: 'line-index',
  title: 'Line Index',
  description: 'Navigation drawn as a drawer of tabbed dividers; pointing at a section draws its divider up.',
  category: 'navigation',
  addedIn: '0.3.0',
  tags: ['section nav', 'file tabs', 'drawer illustration', 'isometric svg', 'docs navigation', 'table of contents'],
  about: {
    use: 'Gives a documentation home, an archive or an annual report an illustrated way to pick a section, with real links under the drawing. It suits three to eight short labels. Because it takes considerable height, it is wrong for a persistent header, where Morph Menu belongs. Pointing at a link raises the matching divider.',
    how: 'An isometric drawer is built from SVG paths using the installed line-figure and iso helpers, with springs lifting the pointed card and nudging its neighbours; the loop sleeps once they settle. It does not autoplay. Clicking the drawing follows the pointed link, and plain anchors work by keyboard and touch. Reduced motion moves dividers without easing.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'line-figure', 'iso'],
  files: [{ path: 'registry/ui/line-index.tsx', type: 'registry:ui' }],
  props: [
    { name: 'items', type: '{ label; href }[]', description: 'The sections.' },
    { name: 'current', type: 'number', default: '0', description: 'The section you are on.' },
    ...lineFigureProps.filter((prop) => prop.name !== 'autoplay'),
  ],
  controls: lineFigureControls('Lift').filter((control) => control.prop !== 'autoplay'),
  snippet: { attributes: 'items={items}' },
  usage: `import { LineIndex } from '@/components/ui/line-index'

const items = [{ label: 'Guides', href: '/guides' }]

export function Example() {
  return <LineIndex items={items} className="max-w-xl" />
}`,
  related: ['line-dock'],
}
