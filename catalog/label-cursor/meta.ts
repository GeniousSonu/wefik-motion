import type { ComponentMeta } from '../types'

export const labelCursor: ComponentMeta = {
  name: 'label-cursor',
  title: 'Label Cursor',
  description: 'A pill label that follows the pointer and updates its text when inside areas marked with `data-cursor-label`.',
  category: 'cursor',
  addedIn: '0.4.0',
  playable: true,
  tags: ['cursor', 'label', 'pill', 'tooltip', 'interaction', 'drag', 'view', 'pointer'],
  about: {
    use: 'Common on design portfolio, art gallery, carousel, and drag-and-drop surfaces where you want the cursor to announce what a click will do ("Drag", "View", "Open", "Play"). Mark any element with `data-cursor-label="Drag"` and the pill automatically updates when the pointer enters. No extra event handlers needed on those elements.',
    how: 'Mark anything with data-cursor-label and those words appear beside the pointer while it is over that element. The label follows on a spring that rests as soon as it has caught up, so no frames run while the pointer is still. It is only a hint for the eye: say the same in the text of the link or button. On touch it follows a finger drawn sideways. With reduced motion the ordinary cursor stays and nothing follows it.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-fine-pointer', 'use-motion-safe', 'wasp', 'wasp-physics'],
  files: [{ path: 'registry/ui/label-cursor.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'ReactNode', description: 'Content the cursor effect is scoped to.' },
    { name: 'defaultLabel', type: 'string', default: "''", description: 'Label when not hovering a marked area. Empty hides the pill.' },
    { name: 'offset', type: '[number, number]', default: '[12, -8]', description: 'Offset from pointer tip in pixels [x, y].' },
    { name: 'spring', type: 'number', default: '0.25', description: 'Follow spring, 0–1.' },
    { name: 'background', type: 'string', description: 'Background colour of the pill.' },
    { name: 'textColor', type: 'string', description: 'Text colour of the pill.' },
  ],
  controls: [
    { type: 'range', prop: 'spring', label: 'Spring', min: 0.05, max: 0.6, step: 0.05, default: 0.25 },
    { type: 'color', prop: 'background', label: 'Background', default: 'rgba(0,0,0,0.85)' },
    { type: 'color', prop: 'textColor', label: 'Text colour', default: '#fff' },
  ],
  presets: [
    { name: 'Default', values: {} },
    { name: 'Light pill', values: { background: '#fff', textColor: '#111' } },
    { name: 'Coloured', values: { background: '#f97316', textColor: '#fff' } },
  ],
  snippet: { children: '<div data-cursor-label="Drag">Your area</div>' },
  usage: `import { LabelCursor } from '@/components/ui/label-cursor'

export function Example() {
  return (
    <LabelCursor className="relative min-h-80">
      <div data-cursor-label="View project" className="absolute inset-0 cursor-none" />
      <h2 className="relative text-3xl font-bold">Move over the card</h2>
    </LabelCursor>
  )
}`,
  related: ['blend-cursor', 'trail-cursor', 'crosshair-cursor'],
}
