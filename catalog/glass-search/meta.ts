import type { ComponentMeta } from '../types'

export const glassSearch: ComponentMeta = {
  name: 'glass-search',
  title: 'Glass Search',
  description: 'A bubble of liquid glass that stretches into a search bar, and shrinks back when you are done.',
  category: 'liquid-glass',
  fill: true,
  addedIn: '0.2.0',
  dependencies: ['motion'],
  registryDependencies: ['utils', 'glass-surface', 'use-motion-safe'],
  files: [{ path: 'registry/ui/glass-search.tsx', type: 'registry:ui' }],
  props: [
    { name: 'onSearch', type: '(value: string) => void', description: 'Called with the text on Enter or the search icon.' },
    { name: 'open', type: 'boolean', description: 'Controlled open state. Pair it with onOpenChange.' },
    { name: 'defaultOpen', type: 'boolean', default: 'false', description: 'Start as a bar instead of a bubble.' },
    { name: 'onOpenChange', type: '(open: boolean) => void', description: 'Called when it opens or closes.' },
    { name: 'value', type: 'string', description: 'Controlled text. Pair it with onValueChange.' },
    { name: 'defaultValue', type: 'string', default: "''", description: 'Starting text when uncontrolled.' },
    { name: 'onValueChange', type: '(value: string) => void', description: 'Called as the text changes.' },
    { name: 'label', type: 'string', default: "'Search'", description: 'Accessible name of the search.' },
    { name: 'placeholder', type: 'string', default: "'Search'", description: 'Hint shown in the empty field.' },
    { name: 'width', type: 'number', default: '282', description: 'Width when open, in pixels.' },
    { name: 'size', type: 'number', default: '76', description: 'Height of the bar, and width of the bubble, in pixels.' },
    { name: 'theme', type: "'auto' | 'light' | 'dark'", default: "'auto'", description: "The glass colours: follow the page's theme, or stay light or dark." },
  ],
  controls: [
    { type: 'range', prop: 'width', label: 'Open width', min: 200, max: 360, step: 2, default: 282 },
    { type: 'range', prop: 'size', label: 'Size', min: 56, max: 96, step: 2, default: 76 },
    { type: 'text', prop: 'placeholder', label: 'Placeholder', default: 'Search' },
    { type: 'select', prop: 'theme', label: 'Theme', options: ['auto', 'light', 'dark'], default: 'auto' },
  ],
  snippet: { attributes: 'onSearch={(text) => console.log(text)}' },
  usage: `'use client'

import { GlassSearch } from '@/components/ui/glass-search'

export function Example() {
  return <GlassSearch onSearch={(text) => console.log(text)} />
}`,
  related: ['glass-button', 'glass-slider'],
}
