import type { ComponentMeta } from '../types'
export const mobileTabBar: ComponentMeta = {
  name: 'mobile-tab-bar', title: 'Mobile Tab Bar', description: 'A bottom navigation bar with a bubble that hops to the active item.',
  category: 'navigation', addedIn: '0.4.0',
  tags: ['bottom nav', 'tab bar', 'mobile navigation', 'app navigation', 'bottom bar', 'iOS nav bar'],
  about: {
    use: 'The standard bottom navigation pattern for mobile-first apps. Use when you have between three and five top-level sections. Fewer than three items can be a plain row of links; more than five overwhelms the bar.',
    how: 'One bubble lies behind the items, and CSS moves it with a curve that goes a little too far and comes back. Its place is read from the layout before the first paint and again whenever the width changes, for example when a phone is turned. The active item is marked as the current page for screen readers. With reduced motion the bubble is simply in its new place.',
  },
  dependencies: [], registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/mobile-tab-bar.tsx', type: 'registry:ui' }],
  props: [
    { name: 'items', type: 'MobileTabItem[]', description: 'The navigation items. Each has an id, label, and icon.' },
    { name: 'defaultItem', type: 'string', description: 'Id of the initially active item.' },
    { name: 'onItemChange', type: '(id: string) => void', description: 'Callback when the active item changes.' },
  ],
  controls: [],
  playable: true,
  snippet: { children: `items={items}` },
  usage: `'use client'\nimport { MobileTabBar } from '@/components/ui/mobile-tab-bar'\n\nexport function Example() {\n  return (\n    <MobileTabBar\n      items={[\n        { id: 'home', label: 'Home', icon: <span>🏠</span> },\n        { id: 'search', label: 'Search', icon: <span>🔍</span> },\n        { id: 'profile', label: 'Profile', icon: <span>👤</span> },\n      ]}\n    />\n  )\n}`,
  related: ['slide-tabs', 'rail-sidebar', 'page-dots'],
}
