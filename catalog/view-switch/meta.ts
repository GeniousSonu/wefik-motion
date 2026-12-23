import type { ComponentMeta } from '../types'

export const viewSwitch: ComponentMeta = {
  name: 'view-switch',
  title: 'View Switch',
  description: 'Direction-aware slide/fade transitions between keyed views, with animated height so the container grows and shrinks smoothly.',
  category: 'transitions',
  addedIn: '0.4.0',
  tags: ['view transition', 'tab transition', 'panel swap', 'slide transition', 'direction aware', 'animated tabs'],
  about: {
    use: 'Use as a drop-in for tabs, wizard steps, or any UI that swaps between discrete named panels. The direction is inferred from the order the keys have been seen, so forward navigation slides left-in and backward slides right-in. Override with `direction` when the automatic inference is wrong.',
    how: 'Two panels are rendered during the transition: the outgoing one and the incoming one. WASP animates both simultaneously. The container height is tweened from the old view\'s height to the new one, so there is no jump. With reduced motion the swap is instant.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'wasp'],
  files: [{ path: 'registry/ui/view-switch.tsx', type: 'registry:ui' }],
  props: [
    { name: 'activeKey', type: 'string | number', description: 'The key of the currently active view.' },
    { name: 'direction', type: "'left' | 'right' | 'up' | 'down' | 'auto'", default: "'auto'", description: 'Direction the new view enters from.' },
    { name: 'duration', type: 'number', default: '0.35', description: 'Transition duration in seconds.' },
    { name: 'animateHeight', type: 'boolean', default: 'true', description: 'Whether to animate the container height when views have different heights.' },
  ],
  controls: [
    { type: 'range', prop: 'duration', label: 'Duration (s)', min: 0.1, max: 1.0, step: 0.05, default: 0.35 },
    { type: 'boolean', prop: 'animateHeight', label: 'Animate height', default: true },
  ],
  usage: `'use client'

import { useState } from 'react'
import { ViewSwitch, View } from '@/components/ui/view-switch'

export function Example() {
  const [tab, setTab] = useState('a')
  return (
    <>
      <div>
        <button onClick={() => setTab('a')}>Tab A</button>
        <button onClick={() => setTab('b')}>Tab B</button>
      </div>
      <ViewSwitch activeKey={tab}>
        <View viewKey="a"><p>Content for A</p></View>
        <View viewKey="b"><p>Content for B - taller</p><p>Extra line</p></View>
      </ViewSwitch>
    </>
  )
}`,
  related: ['curtain-transition', 'slat-transition', 'page-transition'],
}
