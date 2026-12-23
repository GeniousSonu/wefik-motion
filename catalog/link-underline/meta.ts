import type { ComponentMeta } from '../types'

export const linkUnderline: ComponentMeta = {
  name: 'link-underline',
  title: 'Link Underline',
  description: 'An inline link with five underline animation styles: draw, swap, wave, highlight and strike.',
  category: 'buttons',
  addedIn: '0.4.0',
  tags: ['animated underline', 'link hover', 'text link', 'underline draw', 'highlight link', 'inline link'],
  about: {
    use: 'Drop it into body copy or navigation where a plain underline is too static and a hover background colour feels too heavy. The draw and swap effects are the subtlest and work at any text size. The highlight effect is good for callouts inside long text. Avoid using more than one effect on the same page or the page reads as inconsistent.',
    how: 'Each effect is a pure-CSS state machine on a child span. Draw and strike use transform-origin with scaleX transitioning between 0 and 1. Swap runs two lines in sequence. Wave delegates to text-decoration-style: wavy and transitions its colour. Highlight positions the span behind the text as a full-height pseudo-background. No JS, no layout reads.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/link-underline.tsx', type: 'registry:ui' }],
  props: [
    { name: 'effect', type: "'draw' | 'swap' | 'wave' | 'highlight' | 'strike'", default: "'draw'", description: 'Animation style for the underline.' },
    { name: 'color', type: 'string', description: 'Colour of the underline or highlight, as any CSS colour. Defaults to currentColor.' },
    { name: 'color2', type: 'string', description: 'Second colour for the swap effect incoming underline. Defaults to color.' },
    { name: 'thickness', type: 'number', default: '1.5', description: 'Thickness of the underline in pixels.' },
    { name: 'duration', type: 'number', default: '0.35', description: 'Seconds the transition takes.' },
    { name: 'href', type: 'string', description: 'Link destination.' },
  ],
  controls: [
    { type: 'select', prop: 'effect', label: 'Effect', options: ['draw', 'swap', 'wave', 'highlight', 'strike'], default: 'draw' },
    { type: 'color', prop: 'color', label: 'Colour', default: '' },
    { type: 'color', prop: 'color2', label: 'Swap second colour', default: '' },
    { type: 'range', prop: 'thickness', label: 'Thickness (px)', min: 0.5, max: 4, step: 0.5, default: 1.5 },
    { type: 'range', prop: 'duration', label: 'Duration (s)', min: 0.1, max: 1, step: 0.05, default: 0.35 },
    { type: 'range', prop: 'fontSize', label: 'Font size', min: 14, max: 32, step: 1, default: 18, demoOnly: true },
  ],
  usage: `import { LinkUnderline } from '@/components/ui/link-underline'

export function Example() {
  return (
    <p>
      Read our{' '}
      <LinkUnderline href="/docs" effect="draw">documentation</LinkUnderline>
      {' '}for more.
    </p>
  )
}`,
  related: ['arrow-link', 'draw-button', 'fill-button'],
}
