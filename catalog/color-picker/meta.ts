import type { ComponentMeta } from '../types'

export const colorPicker: ComponentMeta = {
  name: 'color-picker',
  title: 'Color Picker',
  description: 'A panel for choosing a colour from a grid, a spectrum or sliders, with opacity and saved colours.',
  category: 'inputs',
  group: 'Color',
  addedIn: '0.2.0',
  dependencies: [],
  registryDependencies: ['utils', 'color'],
  files: [{ path: 'registry/ui/color-picker.tsx', type: 'registry:ui' }],
  props: [
    { name: 'value', type: 'string', description: 'The colour as "#rrggbb" or "#rrggbbaa". Give it to control the picker yourself.' },
    { name: 'defaultValue', type: 'string', default: "'#3b82f6'", description: 'The colour to start with when the picker keeps its own value.' },
    { name: 'onChange', type: '(value: string) => void', description: 'Called with "#rrggbb", or "#rrggbbaa" once the colour is see-through.' },
    { name: 'mode', type: "'grid' | 'spectrum' | 'slider'", default: "'grid'", description: 'Which view opens first.' },
    { name: 'alpha', type: 'boolean', default: 'true', description: 'Offer an opacity slider.' },
    { name: 'swatches', type: 'string[]', description: 'Saved colours shown at the bottom. A plus button adds the current colour.' },
    { name: 'title', type: 'string', default: "'Colors'", description: 'The name at the top, and the name of the panel for screen readers.' },
    { name: 'theme', type: "'auto' | 'light' | 'dark'", default: "'auto'", description: "The panel's colours: follow the page's theme, or stay light or dark." },
    { name: 'surface', type: 'string', default: "''", description: 'Paints the panel any colour you like. Text and controls adjust to stay readable. Wins over theme.' },
    { name: 'onClose', type: '() => void', description: 'Shows a close button when given.' },
  ],
  controls: [
    { type: 'select', prop: 'mode', label: 'View', options: ['grid', 'spectrum', 'slider'], default: 'grid' },
    { type: 'select', prop: 'theme', label: 'Panel theme', options: ['auto', 'light', 'dark'], default: 'auto' },
    { type: 'color', prop: 'surface', label: 'Panel colour', default: '' },
    { type: 'boolean', prop: 'alpha', label: 'Opacity', default: true },
    { type: 'text', prop: 'title', label: 'Title', default: 'Colors' },
    { type: 'color', prop: 'defaultValue', label: 'Start colour', default: '#3b82f6' },
  ],
  usage: `'use client'

import { useState } from 'react'
import { ColorPicker } from '@/components/ui/color-picker'

export function Example() {
  const [color, setColor] = useState('#3b82f6')
  return <ColorPicker value={color} onChange={setColor} />
}`,
  related: ['gpu-pod-card'],
}
