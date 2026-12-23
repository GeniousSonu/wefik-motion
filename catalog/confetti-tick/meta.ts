import type { ComponentMeta } from '../types'

export const confettiTick: ComponentMeta = {
  name: 'confetti-tick',
  title: 'Confetti Tick',
  description: 'A success tick that draws itself with a small burst of confetti dots on each transition to done.',
  category: 'micro',
  addedIn: '0.4.0',
  tags: ['success', 'tick', 'check', 'confetti', 'celebration', 'feedback', 'animation', 'micro-interaction'],
  about: {
    use: 'Use as a visual reward for completed steps: form submissions, purchases, task completion, onboarding. Keep it subtle; it complements a message; it is not the message. For large, page-level celebrations, pair with toast-stack.',
    how: 'The circle pops in with a spring overshoot (`cubic-bezier(0.34, 1.56, 0.64, 1)`). Eight confetti dots fly outward on radial trajectories via CSS custom property `--tx`/`--ty` animation. Each `true → true` toggle of `success` increments a React `key` to re-trigger the animation. `useMotionSafe` suppresses dots and spring when `prefers-reduced-motion: reduce` is set.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe'],
  files: [{ path: 'registry/ui/confetti-tick.tsx', type: 'registry:ui' }],
  props: [
    { name: 'success', type: 'boolean', default: 'false', description: 'Show and animate the tick. Toggle from false→true to re-trigger.' },
    { name: 'size', type: 'number', default: '64', description: 'Diameter in px.' },
  ],
  controls: [
    { type: 'boolean', prop: 'success', label: 'Success', default: false },
    { type: 'range', prop: 'size', label: 'Size', min: 24, max: 128, step: 8, default: 64 },
  ],
  usage: `'use client'
import { useState } from 'react'
import { ConfettiTick } from '@/components/ui/confetti-tick'

export function Example() {
  const [done, setDone] = useState(false)
  return (
    <div className="flex flex-col items-center gap-4">
      <ConfettiTick success={done} size={56} />
      <button onClick={() => setDone((v) => !v)}>Toggle</button>
    </div>
  )
}`,
  related: ['progress-steps', 'skeleton-swap', 'toast-stack'],
}
