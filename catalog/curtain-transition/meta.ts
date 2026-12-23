import type { ComponentMeta } from '../types'

export const curtainTransition: ComponentMeta = {
  name: 'curtain-transition',
  title: 'Curtain Transition',
  description: 'Coloured panels sweep across to cover content, the view is swapped behind them, then they retreat to reveal the new content.',
  category: 'transitions',
  addedIn: '0.4.0',
  tags: ['curtain transition', 'panel wipe', 'theatre transition', 'cover reveal', 'slide panels', 'page wipe'],
  about: {
    use: 'Use for dramatic full-screen view changes in portfolios, landing pages, or anything where the transition itself is part of the experience. The number of panels and the colour should complement the site\'s palette. Too many panels (> 10) starts to look glitchy; three to seven reads cleanly.',
    how: 'Each panel animates from scaleX 0 to 1 with a small stagger to cover the content, then from 1 to 0 (from the other origin) to reveal the new view. WASP handles the sequencing. The content swap happens in a 50 ms window between the cover and reveal phases, so the browser has time to re-render.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'wasp'],
  files: [{ path: 'registry/ui/curtain-transition.tsx', type: 'registry:ui' }],
  props: [
    { name: 'view', type: 'string | number', description: 'Key of the currently visible view. Change it to trigger the transition.' },
    { name: 'panels', type: 'number', default: '5', description: 'Number of panels sweeping across.' },
    { name: 'color', type: 'string', default: "'#171717'", description: 'Panel fill colour.' },
    { name: 'duration', type: 'number', default: '0.4', description: 'Duration of each sweep in seconds.' },
    { name: 'direction', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: 'Direction the panels sweep.' },
  ],
  controls: [
    { type: 'range', prop: 'panels', label: 'Panels', min: 2, max: 12, step: 1, default: 5 },
    { type: 'range', prop: 'duration', label: 'Duration (s)', min: 0.15, max: 0.8, step: 0.05, default: 0.4 },
    { type: 'select', prop: 'direction', label: 'Direction', options: ['horizontal', 'vertical'], default: 'horizontal' },
  ],
  usage: `'use client'

import { useState } from 'react'
import { CurtainTransition, CurtainView } from '@/components/ui/curtain-transition'

export function Example() {
  const [view, setView] = useState('a')
  return (
    <CurtainTransition view={view} className="h-64">
      <CurtainView viewKey="a">
        <div className="p-8 bg-stone-100">View A</div>
      </CurtainView>
      <CurtainView viewKey="b">
        <div className="p-8 bg-blue-50">View B</div>
      </CurtainView>
    </CurtainTransition>
  )
}`,
  related: ['slat-transition', 'pixel-transition', 'view-switch'],
}
