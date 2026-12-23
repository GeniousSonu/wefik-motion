import type { ComponentMeta } from '../types'

export const themeWipe: ComponentMeta = {
  name: 'theme-wipe',
  title: 'Theme Wipe',
  description: "A theme toggle that uses a WASP iris page transition to wipe the page to light or dark from the button's location.",
  category: 'transitions',
  addedIn: '0.4.0',
  tags: ['theme toggle', 'dark mode', 'iris transition', 'theme wipe', 'dark light toggle', 'theme switcher'],
  about: {
    use: 'Drop this into your navigation bar and wire up your theme state. The iris wiping effect makes the theme change feel deliberate and spatial - the new theme radiates out from the spot you touched. Fully controlled, so it works with any theme management system (CSS variables, Tailwind dark mode, next-themes, etc.).',
    how: 'Uses WASP\'s `pageTransition` with the `iris` look. The from point is the button\'s centre, computed at click time with `getBoundingClientRect`. Because pageTransition wraps `document.startViewTransition`, it falls back to an instant swap on unsupported browsers, and fires `onThemeChange` synchronously with reduced motion.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-wasp'],
  files: [{ path: 'registry/ui/theme-wipe.tsx', type: 'registry:ui' }],
  props: [
    { name: 'theme', type: "'light' | 'dark'", description: 'The current theme. Must be controlled by your app.' },
    { name: 'onThemeChange', type: "(theme: 'light' | 'dark') => void", description: 'Called with the new theme. Apply it in your state/context.' },
  ],
  controls: [],
  usage: `'use client'

import { useState } from 'react'
import { ThemeWipe } from '@/components/ui/theme-wipe'

export function Example() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light')

  function applyTheme(next: 'light' | 'dark') {
    document.documentElement.classList.toggle('dark', next === 'dark')
    setTheme(next)
  }

  return <ThemeWipe theme={theme} onThemeChange={applyTheme} />
}`,
  related: ['page-transition', 'route-progress'],
}
