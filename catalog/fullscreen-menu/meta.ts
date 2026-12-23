import type { ComponentMeta } from '../types'
export const fullscreenMenu: ComponentMeta = {
  name: 'fullscreen-menu', title: 'Fullscreen Menu', description: 'An overlay menu with staggered huge links and a focus trap.',
  category: 'navigation', addedIn: '0.4.0',
  tags: ['overlay menu', 'fullscreen nav', 'hamburger menu', 'immersive navigation', 'staggered menu', 'modal nav'],
  about: {
    use: 'Best for portfolios, agency sites, or landing pages where the navigation is not visible at all times and you want the reveal to feel like an event. The large type and staggered animation create an immersive moment. It is not right for dense apps where the user needs navigation at all times.',
    how: 'The overlay is a fixed full-viewport div. Opening sets data-open which triggers the CSS opacity transition. Each link has a staggered transition-delay so they appear in sequence. Focus is trapped to the overlay while it is open using a keydown listener that cycles focus at the boundaries. Escape closes the menu and returns focus to the trigger.',
  },
  dependencies: [], registryDependencies: ['utils', 'use-motion-safe'],
  files: [{ path: 'registry/ui/fullscreen-menu.tsx', type: 'registry:ui' }],
  props: [
    { name: 'links', type: 'FullscreenLink[]', description: 'The navigation links. Each has an id, label, optional href, and optional onSelect.' },
    { name: 'aria-label', type: 'string', description: 'Name of the menu for screen readers.' },
    { name: 'triggerLabel', type: 'string', default: "'Open menu'", description: 'Accessible label for the trigger button.' },
  ],
  controls: [],
  playable: true,
  snippet: { children: `links={links}` },
  usage: `'use client'\nimport { FullscreenMenu } from '@/components/ui/fullscreen-menu'\n\nexport function Example() {\n  return (\n    <FullscreenMenu\n      links={[\n        { id: 'work', label: 'Work', href: '/work' },\n        { id: 'about', label: 'About', href: '/about' },\n        { id: 'contact', label: 'Contact', href: '/contact' },\n      ]}\n    />\n  )\n}`,
  related: ['command-menu', 'slide-tabs', 'rail-sidebar'],
}
