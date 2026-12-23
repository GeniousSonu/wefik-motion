import type { ComponentMeta } from '../types'

export const progressSteps: ComponentMeta = {
  name: 'progress-steps',
  title: 'Progress Steps',
  description: 'A checkout-style step indicator with animated connecting lines that draw from step to step.',
  category: 'micro',
  addedIn: '0.4.0',
  tags: ['progress', 'steps', 'stepper', 'wizard', 'checkout', 'onboarding', 'breadcrumb'],
  about: {
    use: 'Use for multi-step flows: checkout, sign-up, onboarding, settings wizards. Keep the step count between 2 and 7. For a linear read-only history, horizontal works well; vertical suits longer step labels or when space is limited.',
    how: 'Each connecting line holds an absolutely positioned fill div that scales from 0 to 1 on the axis when the previous step completes. The tick is hidden until the step is complete. The component uses `role="list"` and `aria-current="step"` for accessible navigation context. Reduced motion stops the line drawing.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/progress-steps.tsx', type: 'registry:ui' }],
  props: [
    { name: 'steps', type: 'Step[]', description: 'Array of { label, description? } objects.' },
    { name: 'current', type: 'number', description: 'Zero-based index of the active step.' },
    { name: 'orientation', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: 'Layout axis.' },
  ],
  controls: [
    { type: 'range', prop: 'current', label: 'Current step', min: 0, max: 3, step: 1, default: 1 },
    { type: 'select', prop: 'orientation', label: 'Orientation', options: ['horizontal', 'vertical'], default: 'horizontal' },
  ],
  usage: `'use client'
import { useState } from 'react'
import { ProgressSteps } from '@/components/ui/progress-steps'

const STEPS = [
  { label: 'Cart' }, { label: 'Shipping' }, { label: 'Payment' }, { label: 'Review' },
]

export function Example() {
  const [step, setStep] = useState(0)
  return (
    <>
      <ProgressSteps steps={STEPS} current={step} />
      <button onClick={() => setStep((s) => Math.min(s + 1, STEPS.length - 1))}>Next</button>
    </>
  )
}`,
  related: ['skeleton-swap', 'smooth-accordion', 'confetti-tick'],
}
