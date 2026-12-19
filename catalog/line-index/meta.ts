import { lineFigureControls, lineFigureProps } from '../line-figure'
import type { ComponentMeta } from '../types'

export const lineIndex: ComponentMeta = {
  name: 'line-index',
  title: 'Line Index',
  description: 'Navigation drawn as a drawer of tabbed dividers; pointing at a section draws its divider up.',
  category: 'navigation',
  addedIn: '0.3.0',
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
