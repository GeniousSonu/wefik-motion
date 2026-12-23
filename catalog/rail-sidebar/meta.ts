import type { ComponentMeta } from '../types'
export const railSidebar: ComponentMeta = {
  name: 'rail-sidebar', title: 'Rail Sidebar', description: 'A collapsible sidebar that collapses to an icon rail with tooltips.',
  category: 'navigation', addedIn: '0.4.0',
  tags: ['sidebar', 'icon rail', 'collapsible sidebar', 'nav rail', 'drawer navigation', 'app sidebar'],
  about: {
    use: 'The go-to pattern for dashboard and admin apps where the user wants both a compact view and a labelled view. When collapsed, tooltips on hover reveal the labels without expanding the rail. Use it inside a flex container so the main content fills the remaining space.',
    how: 'Width is animated via a CSS transition on a custom property. Collapsed width shows only the icons; expanded width shows icons and labels. Labels have an opacity transition with a small delay so they fade in after the width animation is under way. Tooltips are CSS-only: they appear on hover gated on (hover: hover) only when the rail is collapsed.',
  },
  dependencies: [], registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/rail-sidebar.tsx', type: 'registry:ui' }],
  props: [
    { name: 'items', type: 'RailItem[]', description: 'The navigation items. Each has an id, label, icon, and optional href.' },
    { name: 'logo', type: 'ReactNode', description: 'Optional logo shown in the header of the rail.' },
    { name: 'defaultItem', type: 'string', description: 'The id of the item that is active at first.' },
    { name: 'defaultExpanded', type: 'boolean', default: 'false', description: 'Whether the sidebar starts expanded.' },
    { name: 'openWidth', type: 'number', default: '220', description: 'Width in pixels when expanded.' },
    { name: 'closedWidth', type: 'number', default: '60', description: 'Width in pixels when collapsed.' },
    { name: 'onItemChange', type: '(id: string) => void', description: 'Callback when the active item changes.' },
  ],
  controls: [
    { type: 'boolean', prop: 'defaultExpanded', label: 'Start expanded', default: false },
    { type: 'range', prop: 'openWidth', label: 'Open width (px)', min: 160, max: 320, step: 20, default: 220 },
  ],
  playable: true,
  snippet: { children: `items={items}` },
  usage: `'use client'\nimport { RailSidebar } from '@/components/ui/rail-sidebar'\n\nexport function Example() {\n  return (\n    <div className="flex h-screen">\n      <RailSidebar items={[\n        { id: 'home', label: 'Home', icon: <span>🏠</span> },\n        { id: 'settings', label: 'Settings', icon: <span>⚙️</span> },\n      ]} />\n      <main className="flex-1 p-6">Content</main>\n    </div>\n  )\n}`,
  related: ['hide-header', 'command-menu', 'crumb-trail'],
}
