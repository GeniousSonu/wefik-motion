import type { ComponentMeta } from '../types'

export const waveformSlider: ComponentMeta = {
  name: 'waveform-slider',
  title: 'Waveform',
  description: 'A waveform you scrub like an audio player: played bars take the accent colour and the bars near your pointer lift.',
  category: 'inputs',
  group: 'Range',
  addedIn: '0.3.0',
  tags: ['audio scrubber', 'sound wave progress', 'podcast player', 'seek bar', 'voice message', 'playback timeline'],
  about: {
    use: 'Made for seeking through sound: a podcast episode, a voice note in a chat, a track preview in a beat shop. The bar heights are generated from a seed and are not analysed from your audio, so treat them as decoration. For a picture that moves with real sound, use Audio Waves.',
    how: 'Bars are flex spans coloured up to the current value, and on pointer movement the nearby ones are scaled directly in the DOM. Keys, ARIA and dragging come from the shared range hook, with an optional hidden input. Very high bar counts add elements. Touch scrubs sideways; reduced motion switches off the lifting.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'use-range', 'range'],
  files: [{ path: 'registry/ui/waveform-slider.tsx', type: 'registry:ui' }],
  props: [
    { name: 'value', type: 'number', description: 'Controlled value. Pair it with onValueChange.' },
    { name: 'defaultValue', type: 'number', description: 'Starting value when uncontrolled. Defaults to the middle.' },
    { name: 'onValueChange', type: '(value: number) => void', description: 'Called with the new value as it changes.' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Blocks input and dims the slider.' },
    { name: 'name', type: 'string', description: 'Adds a hidden input, so the slider posts with a form.' },
    { name: 'stiffness', type: 'number', default: '500', description: 'How stiff the settling spring is, when the handle eases onto a value after a key or a let-go. Higher is snappier.' },
    { name: 'damping', type: 'number', default: '32', description: 'How quickly the settling spring dies down. Lower wobbles more.' },
    { name: 'bars', type: 'number', default: '56', description: 'How many bars the wave has.' },
    { name: 'seed', type: 'number', default: '7', description: 'Changes the shape of the wave.' },
    { name: 'height', type: 'number', default: '64', description: 'The height of the whole wave, in pixels.' },
    { name: 'gap', type: 'number', default: '3', description: 'The space between bars, in pixels.' },
    { name: 'roundness', type: 'number', default: '100', description: 'How round the bars are: 0 is square, 100 is a pill.' },
    { name: 'minHeight', type: 'number', default: '20', description: 'How short the quietest bar is, as a percentage of the tallest.' },
    { name: 'align', type: '\'center\' | \'bottom\' | \'top\'', default: '\'center\'', description: 'How the bars line up: on the middle, the bottom or the top.' },
    { name: 'lift', type: 'number', default: '40', description: 'How much the bars near the pointer lift, as a percentage. 0 for none.' },
    { name: 'liftReach', type: 'number', default: '4', description: 'How many bars the lift reaches.' },
    { name: 'showPlayhead', type: 'boolean', default: 'false', description: 'Show a thin line at the playing position.' },
    { name: 'previewJump', type: 'boolean', default: 'false', description: 'Tint the bars between the playing position and the pointer, to preview a jump.' },
    { name: 'accent', type: 'string', description: 'The colour of the filled part, the ring and the lit parts.' },
    { name: 'trackColor', type: 'string', description: 'The colour of the empty part.' },
    { name: 'thumbColor', type: 'string', description: 'The colour of the playhead line.' },
  ],
  controls: [
    { type: 'boolean', prop: 'disabled', label: 'Disabled', default: false },
    { type: 'range', prop: 'stiffness', label: 'Settle stiffness', min: 100, max: 1000, step: 10, default: 500 },
    { type: 'range', prop: 'damping', label: 'Settle damping', min: 5, max: 60, step: 1, default: 32 },
    { type: 'range', prop: 'bars', label: 'Bars', min: 16, max: 160, step: 1, default: 56 },
    { type: 'range', prop: 'seed', label: 'Wave shape', min: 1, max: 40, step: 1, default: 7 },
    { type: 'range', prop: 'height', label: 'Height', min: 24, max: 200, step: 1, default: 64 },
    { type: 'range', prop: 'gap', label: 'Gap', min: 0, max: 12, step: 1, default: 3 },
    { type: 'range', prop: 'roundness', label: 'Roundness', min: 0, max: 100, step: 1, default: 100 },
    { type: 'range', prop: 'minHeight', label: 'Quietest bar (%)', min: 0, max: 90, step: 1, default: 20 },
    { type: 'select', prop: 'align', label: 'Align', options: ['center', 'bottom', 'top'], default: 'center' },
    { type: 'range', prop: 'lift', label: 'Hover lift (%)', min: 0, max: 150, step: 5, default: 40 },
    { type: 'range', prop: 'liftReach', label: 'Lift reach', min: 1, max: 20, step: 1, default: 4 },
    { type: 'boolean', prop: 'showPlayhead', label: 'Playhead', default: false },
    { type: 'boolean', prop: 'previewJump', label: 'Preview jump', default: false },
    { type: 'color', prop: 'accent', label: 'Accent', default: '#84cc16' },
    { type: 'select', prop: 'trackTone', label: 'Track colour', options: ['auto', 'zinc', 'slate', 'lime', 'sky', 'rose', 'amber', 'violet'], default: 'auto', demoOnly: true },
    { type: 'select', prop: 'thumbTone', label: 'Playhead colour', options: ['auto', 'white', 'black', 'lime', 'sky', 'rose', 'amber', 'violet'], default: 'auto', demoOnly: true },
  ],
  snippet: { attributes: 'aria-label="Seek"' },
  usage: `'use client'

import { useState } from 'react'
import { WaveformSlider } from '@/components/ui/waveform-slider'

export function Example() {
  const [value, setValue] = useState(40)
  return <WaveformSlider aria-label="Seek" value={value} onValueChange={setValue} />
}`,
  related: ['dual-range', 'elastic-slider'],
}
