import type { ComponentMeta } from '../types'

export const glowButton: ComponentMeta = {
  name: 'glow-button',
  title: 'Glow Button',
  description: 'A glossy button whose letters pulse in a wave, with a glow that blooms on hover and while it works.',
  category: 'buttons',
  addedIn: '0.3.0',
  tags: ['loading button', 'generate button', 'ai button', 'busy state', 'letter wave', 'neon glow'],
  about: {
    use: 'Built for actions that take a moment, like Generate in an AI writing tool or Export in a video editor, since it swaps to a working label and sets aria-busy by itself or from your own loading prop. For an instant action such as opening a menu the pulsing letters only distract; use a quieter button there.',
    how: 'Each letter is its own span with a delayed opacity animation, and the glow is a gradient on a pseudo-element faded by hue. Everything that moves is opacity or transform, so it is cheap, though the letters loop even at rest. A tap starts the busy state for duration milliseconds. Reduced motion switches the wave and flicker off while keeping the label change.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/glow-button.tsx', type: 'registry:ui' }],
  props: [
    { name: 'label', type: 'string', default: "'Generate'", description: 'Label while idle.' },
    { name: 'loadingLabel', type: 'string', default: "'Generating'", description: 'Label while working.' },
    { name: 'hue', type: 'number', default: '210', description: 'Colour of the glow, as a hue from 0 to 360.' },
    { name: 'loading', type: 'boolean', description: 'Holds the working state on or off. Leave it out to let a click start it for duration.' },
    { name: 'duration', type: 'number', default: '2500', description: 'Milliseconds a click keeps the button working.' },
    { name: 'tone', type: "'auto' | 'light' | 'dark'", default: "'auto'", description: 'Auto is a light button on light pages and a dark one on dark pages.' },
    { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Overall size of the button.' },
    { name: 'shape', type: "'pill' | 'rounded'", default: "'pill'", description: 'Corner style.' },
    { name: 'icon', type: 'boolean', default: 'true', description: 'Show the sparkle icon.' },
    { name: 'disabled', type: 'boolean', default: 'false', description: 'Blocks clicks and dims the button.' },
  ],
  controls: [
    { type: 'text', prop: 'label', label: 'Label', default: 'Generate' },
    { type: 'text', prop: 'loadingLabel', label: 'Working label', default: 'Generating' },
    { type: 'range', prop: 'hue', label: 'Glow hue', min: 0, max: 360, step: 5, default: 210 },
    { type: 'select', prop: 'tone', label: 'Tone', options: ['auto', 'light', 'dark'], default: 'auto' },
    { type: 'select', prop: 'size', label: 'Size', options: ['sm', 'md', 'lg'], default: 'md' },
    { type: 'select', prop: 'shape', label: 'Shape', options: ['pill', 'rounded'], default: 'pill' },
    { type: 'range', prop: 'duration', label: 'Work time (ms)', min: 500, max: 6000, step: 250, default: 2500 },
    { type: 'boolean', prop: 'icon', label: 'Icon', default: true },
    { type: 'boolean', prop: 'disabled', label: 'Disabled', default: false },
  ],
  usage: `'use client'

import { GlowButton } from '@/components/ui/glow-button'

export function Example() {
  return <GlowButton hue={270} onClick={() => console.log('started')} />
}`,
  related: ['orbit-button', 'sheen-button', 'chrome-button'],
}
