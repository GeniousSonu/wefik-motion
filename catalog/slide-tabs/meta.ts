import type { ComponentMeta } from '../types'
export const slideTabs: ComponentMeta = {
  name: 'slide-tabs', title: 'Slide Tabs', description: 'Tabs whose indicator stretches and slides between items.',
  category: 'navigation', addedIn: '0.4.0',
  tags: ['tabs', 'tab bar', 'sliding indicator', 'tab navigation', 'pill tabs', 'underline tabs'],
  about: {
    use: 'Use for switching between views or content sections on the same page. The stretching indicator gives a satisfying sense of travel. Keep to under eight tabs; more than that is better served by a dropdown or sidebar.',
    how: 'One marker lies behind the tabs, and CSS moves and stretches it to the chosen one. Its place is read from the layout before the first paint and again whenever the width changes, so it is right after fonts load too. The arrow keys, Home and End go from tab to tab, and the Tab key goes straight to the content. With reduced motion the marker is simply in its new place.',
  },
  dependencies: [], registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/slide-tabs.tsx', type: 'registry:ui' }],
  props: [
    { name: 'tabs', type: 'SlideTab[]', description: 'The tab items. Each has an id, a label, and optional content.' },
    { name: 'defaultTab', type: 'string', description: 'Id of the initially selected tab.' },
    { name: 'variant', type: "'pill' | 'underline'", default: "'pill'", description: 'Visual style of the tab group.' },
    { name: 'onTabChange', type: '(id: string) => void', description: 'Callback when the active tab changes.' },
  ],
  controls: [{ type: 'select', prop: 'variant', label: 'Variant', options: ['pill', 'underline'], default: 'pill' }],
  playable: true,
  snippet: { children: `tabs={tabs}` },
  usage: `'use client'\nimport { SlideTabs } from '@/components/ui/slide-tabs'\n\nexport function Example() {\n  return (\n    <SlideTabs\n      tabs={[\n        { id: 'one', label: 'Overview' },\n        { id: 'two', label: 'Features' },\n        { id: 'three', label: 'Pricing' },\n      ]}\n    />\n  )\n}`,
  related: ['command-menu', 'mobile-tab-bar', 'page-dots'],
}
