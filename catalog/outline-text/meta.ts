import type { ComponentMeta } from '../types'

export const outlineText: ComponentMeta = {
  name: 'outline-text',
  title: 'Outline Text',
  description: 'Letters drawn in outline by an invisible pen, then filled in.',
  category: 'text',
  addedIn: '0.4.0',
  tags: ['svg text', 'stroke animation', 'draw text', 'handwriting effect', 'line drawing', 'logo animation'],
  about: {
    use: 'For a title that opens a page or a chapter, or a name on a portfolio. The drawing takes a second or two, so give it to something people will look at anyway and keep it to one or two words. Leave the fill off for a big decorative word behind other content. For sentences, choose Line Reveal.',
    how: 'The words are SVG text, one tspan a letter. WASP moves a dash longer than any letter along each outline, staggered, then fades the fill in behind it. It uses whatever font the element has and measures the width once that font has loaded, then scales down to fit narrow screens. It is announced as a single image with the text as its name. Reduced motion shows the finished word.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-wasp', 'wasp', 'wasp-scroll', 'wasp-text'],
  files: [{ path: 'registry/ui/outline-text.tsx', type: 'registry:ui' }],
  props: [
    { name: 'text', type: 'string', description: 'The words to draw.' },
    { name: 'fontSize', type: 'number', default: '120', description: 'Size of the letters in pixels. The drawing shrinks to fit a narrower space.' },
    { name: 'stroke', type: 'string', default: '\'currentColor\'', description: 'Colour of the line.' },
    { name: 'fill', type: 'string', default: '\'currentColor\'', description: 'Colour of the finished letters, or "none" to leave them open.' },
    { name: 'strokeWidth', type: 'number', default: '1.5', description: 'Thickness of the line.' },
    { name: 'duration', type: 'number', default: '1.6', description: 'Seconds each letter takes to draw.' },
    { name: 'stagger', type: 'number', default: '0.09', description: 'Seconds between letters.' },
  ],
  controls: [
    { type: 'text', prop: 'text', label: 'Text', default: 'Northern' },
    { type: 'range', prop: 'fontSize', label: 'Font size', min: 48, max: 220, step: 4, default: 120 },
    { type: 'range', prop: 'strokeWidth', label: 'Line width', min: 0.5, max: 5, step: 0.25, default: 1.5 },
    { type: 'boolean', prop: 'filled', label: 'Fill at the end', default: true, demoOnly: true },
    { type: 'color', prop: 'line', label: 'Line colour', default: '', demoOnly: true },
    { type: 'range', prop: 'duration', label: 'Duration (s)', min: 0.4, max: 4, step: 0.1, default: 1.6 },
    { type: 'range', prop: 'stagger', label: 'Stagger (s)', min: 0, max: 0.4, step: 0.01, default: 0.09 },
  ],
  usage: `import { OutlineText } from '@/components/ui/outline-text'

export function Example() {
  return <OutlineText text="Northern" fontSize={160} fill="none" />
}`,
  related: ['image-text', 'draw-on-scroll', 'blur-text'],
}
