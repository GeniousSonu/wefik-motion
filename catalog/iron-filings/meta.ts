import type { ComponentMeta } from '../types'

export const ironFilings: ComponentMeta = {
  name: 'iron-filings',
  title: 'Iron Filings',
  description: 'A grid of tiny needles that line up with drifting magnetic poles, like iron filings round a magnet. Your pointer is a pole too, and a click flips it.',
  category: 'backgrounds',
  addedIn: '0.3.0',
  tags: ['magnetic field', 'needle grid', 'interactive background', 'physics', 'compass needles', 'monochrome'],
  about: {
    use: 'Speaks to science, engineering, research and hardware subjects, or any page about attraction and alignment: recruitment, matching, search. The restraint of it lets dark text on pale presets stay readable. If you want colour and playfulness from a similar grid of marks, pick Shape Grid instead.',
    how: 'Each cell draws a short needle on Canvas 2D, turned towards the summed pull of a few drifting poles and your pointer, with some inertia. A click or tap flips the pointer\'s polarity. Work scales with the number of needles, so tighter spacing costs more. Off screen it stops; reduced motion settles the field into a still.',
  },
  fill: true,
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/iron-filings.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content above the needles.' },
    { name: 'background', type: 'string', default: "'#06080f'", description: 'Colour behind the needles.' },
    { name: 'color', type: 'string', default: "'#3b5bdb'", description: 'Colour of the needles where the field is weak.' },
    { name: 'accentColor', type: 'string', default: "'#a5f3fc'", description: 'Colour of the needles where the field is strong.' },
    { name: 'spacing', type: 'number', default: '18', description: 'Distance between needles in pixels.' },
    { name: 'length', type: 'number', default: '0.85', description: 'Length of a needle, as a fraction of the spacing.' },
    { name: 'width', type: 'number', default: '1.4', description: 'Thickness of a needle in pixels.' },
    { name: 'poles', type: 'number', default: '3', description: 'How many magnetic poles drift about, from 0 to 6. They alternate north and south.' },
    { name: 'drift', type: 'number', default: '0.3', description: 'How fast the poles drift. 0 holds them still.' },
    { name: 'intensity', type: 'number', default: '0.95', description: 'Overall brightness of the needles, from 0 to 1.' },
    { name: 'response', type: 'number', default: '0.15', description: 'Seconds a needle takes to turn into line with the field.' },
    { name: 'pointerStrength', type: 'number', default: '1', description: 'How strongly the pointer acts as a pole. 0 turns it off.' },
    { name: 'clickFlip', type: 'boolean', default: 'true', description: 'Flip the pointer between north and south when you click.' },
  ],
  controls: [
    { type: 'color', prop: 'background', label: 'Background', default: '#06080f' },
    { type: 'color', prop: 'color', label: 'Weak field', default: '#3b5bdb' },
    { type: 'color', prop: 'accentColor', label: 'Strong field', default: '#a5f3fc' },
    { type: 'range', prop: 'spacing', label: 'Spacing', min: 8, max: 40, step: 1, default: 18 },
    { type: 'range', prop: 'length', label: 'Needle length', min: 0.3, max: 1.6, step: 0.05, default: 0.85 },
    { type: 'range', prop: 'width', label: 'Needle width', min: 0.5, max: 4, step: 0.1, default: 1.4 },
    { type: 'range', prop: 'poles', label: 'Poles', min: 0, max: 6, step: 1, default: 3 },
    { type: 'range', prop: 'drift', label: 'Drift', min: 0, max: 2, step: 0.05, default: 0.3 },
    { type: 'range', prop: 'intensity', label: 'Brightness', min: 0.1, max: 1, step: 0.05, default: 0.95 },
    { type: 'range', prop: 'response', label: 'Response time', min: 0.02, max: 1, step: 0.01, default: 0.15 },
    { type: 'range', prop: 'pointerStrength', label: 'Pointer pole', min: 0, max: 4, step: 0.1, default: 1 },
    { type: 'boolean', prop: 'clickFlip', label: 'Click flips pole', default: true },
  ],
  presets: [
    { name: 'Magnetite', values: {} },
    { name: 'Dipole', values: { poles: 2, drift: 0.12, spacing: 14, length: 0.95, color: '#7c3aed', accentColor: '#f0abfc', background: '#0a0612' } },
    { name: 'Swarm', values: { poles: 6, drift: 0.7, spacing: 12, length: 0.9, width: 1, color: '#059669', accentColor: '#bef264', background: '#04100a' } },
    { name: 'Fine sand', values: { spacing: 9, length: 1, width: 0.9, poles: 4, drift: 0.2, response: 0.08 } },
    { name: 'Heavy nails', values: { spacing: 30, length: 1.2, width: 3, poles: 3, drift: 0.2, response: 0.3, color: '#b45309', accentColor: '#fde68a', background: '#0d0803' } },
    { name: 'Lazy', values: { response: 0.7, drift: 0.15, poles: 3 } },
    { name: 'Ink', values: { background: '#f5f5f4', color: '#a8a29e', accentColor: '#1c1917', intensity: 1, spacing: 16, poles: 3, drift: 0.25 } },
  ],
  snippet: { children: '<h1>Iron filings</h1>' },
  usage: `import { IronFilings } from '@/components/ui/iron-filings'

export function Example() {
  return (
    <IronFilings className="grid min-h-[30rem] place-items-center" poles={3}>
      <h1 className="text-5xl font-semibold text-white">Iron filings</h1>
    </IronFilings>
  )
}`,
  related: ['flow-field', 'shape-grid'],
}
