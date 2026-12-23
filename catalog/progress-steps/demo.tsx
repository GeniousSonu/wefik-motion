'use client'

import { useState } from 'react'
import { ProgressSteps, type ProgressStepsProps } from '@/components/ui/progress-steps'

type Props = Pick<ProgressStepsProps, 'orientation'> & { current?: number }

const CHECKOUT_STEPS = [
  { label: 'Cart' },
  { label: 'Shipping' },
  { label: 'Payment' },
  { label: 'Review' },
]

export default function ProgressStepsDemo({ orientation = 'horizontal', current: controlCurrent }: Props) {
  const [current, setCurrent] = useState(1)
  const activeCurrent = controlCurrent ?? current

  return (
    <div className="flex w-full max-w-xl flex-col gap-8 p-6">
      <ProgressSteps steps={CHECKOUT_STEPS} current={activeCurrent} orientation={orientation} />

      {controlCurrent === undefined && (
        <div className="flex justify-center gap-3">
          <button
            disabled={current === 0}
            onClick={() => setCurrent((s) => Math.max(0, s - 1))}
            className="rounded-lg border border-neutral-200 px-4 py-1.5 text-sm font-medium text-neutral-700 disabled:opacity-40 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            Back
          </button>
          <button
            disabled={current === CHECKOUT_STEPS.length - 1}
            onClick={() => setCurrent((s) => Math.min(CHECKOUT_STEPS.length - 1, s + 1))}
            className="rounded-lg bg-neutral-900 px-4 py-1.5 text-sm font-medium text-white disabled:opacity-40 hover:bg-neutral-700 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100"
          >
            Continue
          </button>
        </div>
      )}

      <div className="border-t border-neutral-100 dark:border-neutral-800" />

      <ProgressSteps
        steps={CHECKOUT_STEPS}
        current={activeCurrent}
        orientation="vertical"
      />
    </div>
  )
}
