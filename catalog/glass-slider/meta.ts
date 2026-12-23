import type { ComponentMeta } from '../types'

export const glassSlider: ComponentMeta = {
  name: 'glass-slider',
  title: 'Glass Slider',
  description: 'A range input whose thumb is a lens of liquid glass that swells under your finger.',
  category: 'inputs',
  group: 'Range',
  fill: true,
  addedIn: '0.2.0',
  tags: ['range input', 'liquid glass', 'ios style slider', 'volume control', 'frosted thumb', 'native slider'],
  about: {
    use: 'Sits well over photography or a colourful player background: volume and scrubbing in a media app, intensity in a photo filter, brightness in a smart-home card. Over plain white the glass has nothing to show, so use Liquid Fill or your normal slider there. It accepts the props of a native range input.',
    how: 'A real input of type range lies invisible on top, so forms, keyboard and screen readers behave natively; two Glass Surface layers draw the track and thumb underneath. The thumb refracts in Chromium and is frosted blur elsewhere. No animation library. It swells while pressed by mouse or finger, unless reduced motion is set.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'glass-surface', 'use-motion-safe'],
  files: [{ path: 'registry/ui/glass-slider.tsx', type: 'registry:ui' }],
  props: [
    { name: 'min', type: 'number', default: '0', description: 'Smallest value.' },
    { name: 'max', type: 'number', default: '100', description: 'Largest value.' },
    { name: 'step', type: 'number', default: '1', description: 'Size of each step.' },
    { name: 'value', type: 'number', description: 'Controlled value. Pair it with onChange.' },
    { name: 'defaultValue', type: 'number', description: 'Starting value when uncontrolled. Defaults to the middle.' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Blocks input and dims the slider.' },
    { name: 'theme', type: "'auto' | 'light' | 'dark'", default: "'auto'", description: "The glass colours: follow the page's theme, or stay light or dark." },
  ],
  controls: [
    { type: 'range', prop: 'min', label: 'Min', min: 0, max: 50, step: 5, default: 0 },
    { type: 'range', prop: 'max', label: 'Max', min: 60, max: 200, step: 10, default: 100 },
    { type: 'range', prop: 'step', label: 'Step', min: 1, max: 20, step: 1, default: 1 },
    { type: 'select', prop: 'theme', label: 'Theme', options: ['auto', 'light', 'dark'], default: 'auto' },
    { type: 'boolean', prop: 'disabled', label: 'Disabled', default: false },
  ],
  snippet: { attributes: 'aria-label="Volume"' },
  usage: `'use client'

import { useState } from 'react'
import { GlassSlider } from '@/components/ui/glass-slider'

export function Example() {
  const [volume, setVolume] = useState(60)
  return <GlassSlider aria-label="Volume" value={volume} onChange={(event) => setVolume(Number(event.target.value))} />
}`,
  related: ['glass-switch', 'glass-button'],
}
