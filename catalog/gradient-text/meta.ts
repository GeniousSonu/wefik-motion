import type { ComponentMeta } from '../types'

export const gradientText: ComponentMeta = {
  name: 'gradient-text',
  title: 'Gradient Text',
  description: 'Text with a continuously flowing colour gradient through it, configurable stops, angle and speed.',
  category: 'text',
  addedIn: '0.4.0',
  tags: ['gradient text', 'rainbow text', 'colour gradient', 'animated gradient', 'flowing colour', 'hero text'],
  about: {
    use: 'Best for single hero words or short phrases, not body copy. The moving gradient draws the eye strongly, so use it on only one element per screen. A slower speed works for ambient decoration; faster draws immediate attention. For dark pages, pick lighter and more saturated stops; for light pages, denser, darker stops read better.',
    how: 'Background-clip: text clips a linear-gradient background to the text shape. The gradient is wider than the element (200%), and a CSS animation moves the background-position from 0% to 200% on a loop so the colours flow. Reduced motion stops the animation at the start position, still showing the gradient as a static colour.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/gradient-text.tsx', type: 'registry:ui' }],
  props: [
    { name: 'text', type: 'string', description: 'The words to show.' },
    { name: 'stops', type: 'string', default: "'#f97316, #e11d48, #fbbf24, #f97316'", description: 'CSS gradient stops, two or more colours.' },
    { name: 'speed', type: 'number', default: '4', description: 'Seconds for one gradient cycle.' },
    { name: 'angle', type: 'number', default: '90', description: 'Angle of the gradient in degrees.' },
    { name: 'as', type: 'ElementType', default: "'span'", description: 'Element to render.' },
  ],
  controls: [
    { type: 'text', prop: 'text', label: 'Text', default: 'Late summer light' },
    { type: 'text', prop: 'stops', label: 'Gradient stops', default: '#f97316, #e11d48, #fbbf24, #f97316' },
    { type: 'range', prop: 'speed', label: 'Speed (s)', min: 1, max: 12, step: 0.5, default: 4 },
    { type: 'range', prop: 'angle', label: 'Angle (°)', min: 0, max: 360, step: 5, default: 90 },
    { type: 'range', prop: 'fontSize', label: 'Font size', min: 20, max: 96, step: 2, default: 56, demoOnly: true },
  ],
  usage: `import { GradientText } from '@/components/ui/gradient-text'

export function Example() {
  return (
    <h1>
      <GradientText text="Beautiful" stops="#f59e0b, #ef4444, #8b5cf6" />
      {' '}by design.
    </h1>
  )
}`,
  related: ['shimmer-text', 'outline-text', 'blur-text'],
}
