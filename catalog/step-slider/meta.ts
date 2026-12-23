import type { ComponentMeta } from '../types'

export const stepSlider: ComponentMeta = {
  name: 'step-slider',
  title: 'Stepped Glass',
  description: 'A stepped slider on a dotted track: a pane of glass for the fill, a bead for the thumb, and a step name that rolls above it as you drag.',
  category: 'inputs',
  group: 'Range',
  addedIn: '0.3.0',
  tags: ['discrete slider', 'segmented range', 'low medium high', 'quality selector', 'named steps', 'snap slider'],
  about: {
    use: 'Choose it when the values are words: reasoning effort in an AI settings panel, render quality, text size, a pricing plan with three or four levels. Each step keeps a visible name. For a continuous number use Liquid Fill or Waveform, and beyond six or seven steps a select menu is kinder.',
    how: 'Built on the shared range hook with motion: dragging, arrow, Page, Home and End keys, ARIA value text with the step name and an optional hidden form input. A tinted pane fills to the thumb, and the name rolls with AnimatePresence. It is all DOM and CSS. Touch drags horizontally while the page scrolls vertically; reduced motion removes the roll.',
  },
  dependencies: ['motion'],
  registryDependencies: ['utils', 'use-motion-safe', 'use-range', 'range'],
  files: [{ path: 'registry/ui/step-slider.tsx', type: 'registry:ui' }],
  props: [
    { name: 'steps', type: 'string[]', default: '[\'Low\', \'Medium\', \'High\']', description: 'One name per step, left to right. At least two.' },
    { name: 'value', type: 'number', description: 'The step, counting from 0. Pair it with onValueChange.' },
    { name: 'defaultValue', type: 'number', description: 'Starting step when uncontrolled. Defaults to the middle one.' },
    { name: 'onValueChange', type: '(index: number, name: string) => void', description: 'Called with the step and its name as it changes.' },
    { name: 'labels', type: '\'ends\' | \'all\' | \'none\'', default: '\'ends\'', description: 'Which step names are written out: the two ends, every step, or none.' },
    { name: 'labelPosition', type: '\'top\' | \'bottom\'', default: '\'top\'', description: 'Where the names sit: above the track or below it.' },
    { name: 'showName', type: 'boolean', default: 'true', description: 'Roll the step\'s name above the handle while you hold it. Not used when every name is already written out.' },
    { name: 'height', type: 'number', default: '24', description: 'The track\'s height, in pixels.' },
    { name: 'thumbWidth', type: 'number', default: '16', description: 'The handle\'s width, in pixels.' },
    { name: 'radius', type: 'number', default: '6', description: 'How round the track and handle are, in pixels.' },
    { name: 'maxWidth', type: 'number', default: '320', description: 'The widest the slider grows, in pixels.' },
    { name: 'ticks', type: 'boolean', default: 'true', description: 'Little marks at every step.' },
    { name: 'dotted', type: 'boolean', default: 'true', description: 'Dots along the track.' },
    { name: 'fillOpacity', type: 'number', default: '100', description: 'How strong the glass fill is, 0 to 100.' },
    { name: 'rollSpeed', type: 'number', default: '180', description: 'How long the name takes to roll, in milliseconds.' },
    { name: 'fillColor', type: 'string', description: 'Tints the glass fill. Left out, it is a plain pane of light.' },
    { name: 'stiffness', type: 'number', default: '500', description: 'How stiff the settling spring is, when the handle eases onto a value after a key or a let-go. Higher is snappier.' },
    { name: 'damping', type: 'number', default: '32', description: 'How quickly the settling spring dies down. Lower wobbles more.' },
    { name: 'accent', type: 'string', description: 'The colour of the filled part, the ring and the lit parts.' },
    { name: 'trackColor', type: 'string', description: 'The colour of the empty part.' },
    { name: 'thumbColor', type: 'string', description: 'The colour of the handle.' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Blocks input and dims the slider.' },
    { name: 'name', type: 'string', description: 'Adds a hidden input holding the step, so it posts with a form.' },
  ],
  controls: [
    { type: 'select', prop: 'names', label: 'Steps', options: ['Low, Medium, High', 'Quiet, Normal, Loud, Max', 'Draft, Good, Better, Best, Ultra', '1x, 2x, 3x, 4x, 5x, 6x'], default: 'Low, Medium, High', demoOnly: true },
    { type: 'select', prop: 'tint', label: 'Glass tint', options: ['none', 'lime', 'sky', 'rose', 'amber', 'violet'], default: 'none', demoOnly: true },
    { type: 'select', prop: 'labels', label: 'Labels', options: ['ends', 'all', 'none'], default: 'ends' },
    { type: 'select', prop: 'labelPosition', label: 'Label position', options: ['top', 'bottom'], default: 'top' },
    { type: 'boolean', prop: 'showName', label: 'Rolling name', default: true },
    { type: 'range', prop: 'height', label: 'Height', min: 12, max: 64, step: 1, default: 24 },
    { type: 'range', prop: 'thumbWidth', label: 'Handle width', min: 6, max: 48, step: 1, default: 16 },
    { type: 'range', prop: 'radius', label: 'Radius', min: 0, max: 32, step: 1, default: 6 },
    { type: 'range', prop: 'maxWidth', label: 'Max width', min: 160, max: 560, step: 10, default: 320 },
    { type: 'boolean', prop: 'ticks', label: 'Step marks', default: true },
    { type: 'boolean', prop: 'dotted', label: 'Dotted track', default: true },
    { type: 'range', prop: 'fillOpacity', label: 'Fill strength', min: 0, max: 100, step: 1, default: 100 },
    { type: 'range', prop: 'rollSpeed', label: 'Roll speed (ms)', min: 0, max: 600, step: 10, default: 180 },
    { type: 'range', prop: 'stiffness', label: 'Settle stiffness', min: 100, max: 1000, step: 10, default: 500 },
    { type: 'range', prop: 'damping', label: 'Settle damping', min: 5, max: 60, step: 1, default: 32 },
    { type: 'color', prop: 'accent', label: 'Accent', default: '#84cc16' },
    { type: 'select', prop: 'trackTone', label: 'Track colour', options: ['auto', 'zinc', 'slate', 'lime', 'sky', 'rose', 'amber', 'violet'], default: 'auto', demoOnly: true },
    { type: 'select', prop: 'thumbTone', label: 'Handle colour', options: ['auto', 'white', 'black', 'lime', 'sky', 'rose', 'amber', 'violet'], default: 'auto', demoOnly: true },
    { type: 'boolean', prop: 'disabled', label: 'Disabled', default: false },
  ],
  snippet: { attributes: 'aria-label="Quality" steps={[\'Low\', \'Medium\', \'High\']}' },
  usage: `'use client'

import { useState } from 'react'
import { StepSlider } from '@/components/ui/step-slider'

export function Example() {
  const [step, setStep] = useState(1)
  return <StepSlider aria-label="Quality" steps={['Low', 'Medium', 'High']} value={step} onValueChange={setStep} labels="all" />
}`,
  related: ['dual-range', 'waveform-slider'],
}
