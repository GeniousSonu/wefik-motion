import type { ComponentMeta } from '../types'
export const commandMenu: ComponentMeta = {
  name: 'command-menu', title: 'Command Menu', description: 'Searchable command palette with fuzzy match, groups, and keyboard navigation.',
  category: 'navigation', addedIn: '0.4.0',
  tags: ['command palette', 'cmd+k', 'search', 'spotlight', 'quick actions', 'keyboard navigation', 'fuzzy search'],
  about: {
    use: 'Add a command menu to any app that has more than a handful of actions. Power users love being able to do anything from the keyboard. It is especially useful in dashboard or admin interfaces. Keep the total number of items under 100 , as after that, the list becomes hard to scan and a full search experience is better.',
    how: 'It is a native modal dialog, so the browser keeps the keyboard inside, makes the page behind it inert and gives focus back when it closes. Typing filters by exact text first, then by letters in order. Focus stays in the field while the arrow keys move through the list, and screen readers are told which entry is current. Enter runs it and Escape closes. Ctrl K or Command K opens it from anywhere on the page.',
  },
  dependencies: [], registryDependencies: ['utils', 'use-motion-safe'],
  files: [{ path: 'registry/ui/command-menu.tsx', type: 'registry:ui' }],
  props: [
    { name: 'items', type: 'CommandItem[]', description: 'The commands. Each has an id, label, optional group, icon, keyboard shortcut, and onSelect.' },
    { name: 'triggerLabel', type: 'string', default: "'Open command menu'", description: 'Label shown on the trigger button.' },
    { name: 'placeholder', type: 'string', default: "'Search commands\u2026'", description: 'Placeholder text in the search input.' },
    { name: 'emptyText', type: 'string', default: "'No commands found'", description: 'Text shown when no items match the query.' },
  ],
  controls: [],
  playable: true,
  snippet: { children: `items={items}` },
  usage: `'use client'\nimport { CommandMenu } from '@/components/ui/command-menu'\n\nexport function Example() {\n  return (\n    <CommandMenu\n      items={[\n        { id: 'home', label: 'Go to home', group: 'Navigation', onSelect: () => {} },\n        { id: 'settings', label: 'Open settings', group: 'Navigation', keys: ['⌘', ','] },\n      ]}\n    />\n  )\n}`,
  related: ['slide-tabs', 'fullscreen-menu', 'hide-header'],
}
