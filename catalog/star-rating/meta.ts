import type { ComponentMeta } from '../types'

export const starRating: ComponentMeta = {
  name: 'star-rating',
  title: 'Star Rating',
  description: 'A radio-group star picker with hover preview and optional half-star steps.',
  category: 'micro',
  addedIn: '0.4.0',
  tags: ['rating', 'stars', 'review', 'score', 'radio', 'half star', 'feedback'],
  about: {
    use: 'Reach for this in product pages, review forms, and satisfaction surveys. It supports both whole-star and half-star precision. When only displaying a computed average rather than taking input, pass readOnly and a decimal value.',
    how: 'Under the stars are plain radio buttons, so arrow keys, forms and screen readers work as they do everywhere. With halves on, each star has two areas to press, side by side. Moving the mouse over them shows a score without choosing it. Read only, the whole row is one picture named with its score. Reduced motion takes away the small jump.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/star-rating.tsx', type: 'registry:ui' }],
  props: [
    { name: 'count', type: 'number', default: '5', description: 'Number of stars.' },
    { name: 'halves', type: 'boolean', default: 'false', description: 'Whether half-star steps are allowed.' },
    { name: 'value', type: 'number', description: 'Controlled rating value.' },
    { name: 'defaultValue', type: 'number', default: '0', description: 'Uncontrolled initial value.' },
    { name: 'onChange', type: '(value: number) => void', description: 'Called when the user picks a rating.' },
    { name: 'readOnly', type: 'boolean', default: 'false', description: 'Display only, no interaction.' },
    { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Visual size of the stars.' },
    { name: 'label', type: 'string', default: "'Rating'", description: 'Accessible label for the radiogroup.' },
  ],
  controls: [
    { type: 'range', prop: 'count', label: 'Stars', min: 3, max: 10, step: 1, default: 5 },
    { type: 'boolean', prop: 'halves', label: 'Half steps', default: false },
    { type: 'select', prop: 'size', label: 'Size', options: ['sm', 'md', 'lg'], default: 'md' },
    { type: 'boolean', prop: 'readOnly', label: 'Read only', default: false },
  ],
  usage: `'use client'
import { useState } from 'react'
import { StarRating } from '@/components/ui/star-rating'

export function Example() {
  const [rating, setRating] = useState(0)
  return <StarRating value={rating} onChange={setRating} halves label="Product rating" />
}`,
  related: ['tick-checkbox', 'number-stepper', 'drag-list'],
}
