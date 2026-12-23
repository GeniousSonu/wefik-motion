import type { ComponentMeta } from '../types'

export const glassIcons: ComponentMeta = {
  name: 'glass-icons',
  title: 'Glass Icons',
  description: 'Round lenses of liquid glass you can drag around. Thrown, they stretch out along their path and wobble back to round; let go and they spring home. Arrow keys nudge them.',
  category: 'liquid-glass',
  fill: true,
  addedIn: '0.2.0',
  tags: ['draggable icons', 'liquid glass', 'visionos style', 'lens buttons', 'throwable', 'glass circles'],
  about: {
    use: 'A decorative, touchable row for a launch page or app showcase over a rich photograph, where people can pick up the lenses and watch them spring home. They are movable shapes, not links or buttons, so for icons that navigate use Glass Dock. Three to five fit comfortably.',
    how: 'Motion handles drag within the row and snap back; velocity drives a stretch along the direction of travel. Each lens is a Glass Surface that refracts in Chromium at 420 pixels or less and blurs elsewhere. Touch dragging is captured, arrow keys nudge and Home resets. Reduced motion removes stretching and animated return.',
  },
  dependencies: ['motion'],
  registryDependencies: ['utils', 'glass-surface', 'use-motion-safe'],
  files: [{ path: 'registry/ui/glass-icons.tsx', type: 'registry:ui' }],
  props: [
    { name: 'items', type: '{ label: string; icon: ReactNode }[]', description: 'One lens each. The icon sits above the label.' },
    { name: 'size', type: 'number', default: '104', description: 'Width and height of each lens in pixels. Keep it at 420 or less so the lens can bend the page behind it.' },
    { name: 'label', type: 'string', default: "'Glass icons'", description: 'Accessible name of the group.' },
    { name: 'theme', type: "'auto' | 'light' | 'dark'", default: "'auto'", description: "The glass colours: follow the page's theme, or stay light or dark." },
  ],
  controls: [
    { type: 'range', prop: 'size', label: 'Lens size', min: 80, max: 180, step: 2, default: 104 },
    { type: 'select', prop: 'theme', label: 'Theme', options: ['auto', 'light', 'dark'], default: 'auto' },
  ],
  snippet: { attributes: 'items={items}' },
  usage: `import { GlassIcons } from '@/components/ui/glass-icons'

const items = [
  { label: 'Home', icon: <svg viewBox="0 0 32 32" fill="currentColor"><path d="m3 14 12-11a1.5 1.5 0 0 1 2 0l12 11v14a1 1 0 0 1-1 1h-8v-9h-8v9H4a1 1 0 0 1-1-1z" /></svg> },
]

export function Example() {
  return <GlassIcons items={items} className="h-72" />
}`,
  related: ['glass-search', 'glass-button'],
}
