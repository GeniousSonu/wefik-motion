import type { ComponentMeta } from '../types'

export const hamburgerIcon: ComponentMeta = {
  name: 'hamburger-icon',
  title: 'Hamburger Icon',
  description: 'A three-line menu icon that morphs to a close mark in several styles, with aria-expanded state.',
  category: 'micro',
  addedIn: '0.4.0',
  tags: ['hamburger', 'menu', 'toggle', 'close', 'icon', 'nav', 'morph', 'sidebar'],
  about: {
    use: 'Use as the toggle trigger for a mobile navigation drawer or sidebar. Keep the icon accessible by passing a descriptive label for both states. It is a button, not a link ; use it only to show or hide UI, never to navigate.',
    how: 'Three SVG lines share a CSS transition. Each style (spin, squeeze, arrow, elastic) reposition and rotate the top and bottom lines to form a cross or chevron, while the middle line fades. Transform-origin is the line\'s own centre, so the morph stays centred. Reduced motion removes all transitions.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/hamburger-icon.tsx', type: 'registry:ui' }],
  props: [
    { name: 'open', type: 'boolean', description: 'Whether the menu is open.' },
    { name: 'onToggle', type: '() => void', description: 'Called when the button is clicked.' },
    { name: 'morph', type: "'spin' | 'squeeze' | 'arrow' | 'elastic'", default: "'spin'", description: 'Visual morph animation.' },
    { name: 'size', type: 'number', default: '24', description: 'SVG icon size in pixels.' },
    { name: 'openLabel', type: 'string', default: "'Open menu'", description: 'aria-label when closed.' },
    { name: 'closeLabel', type: 'string', default: "'Close menu'", description: 'aria-label when open.' },
  ],
  controls: [
    { type: 'select', prop: 'morph', label: 'Style', options: ['spin', 'squeeze', 'arrow', 'elastic'], default: 'spin' },
    { type: 'range', prop: 'size', label: 'Size', min: 16, max: 48, step: 2, default: 24 },
  ],
  playable: true,
  usage: `'use client'
import { useState } from 'react'
import { HamburgerIcon } from '@/components/ui/hamburger-icon'

export function Example() {
  const [open, setOpen] = useState(false)
  return <HamburgerIcon open={open} onToggle={() => setOpen(!open)} morph="spin" />
}`,
  related: ['smooth-accordion', 'spring-tooltip', 'morph-menu'],
}
