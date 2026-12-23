'use client'

import { useState } from 'react'
import { ConfettiTick, type ConfettiTickProps } from '@/components/ui/confetti-tick'

type Props = Pick<ConfettiTickProps, 'success' | 'size'>

export default function ConfettiTickDemo({ success: successProp, size = 72 }: Props) {
  const [success, setSuccess] = useState(false)
  const active = successProp !== undefined ? successProp : success

  return (
    <div className="flex flex-col items-center gap-6 p-8">
      <div className="flex flex-col items-center gap-3">
        <ConfettiTick success={active} size={size} />
        <p className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
          {active ? 'Payment received' : 'Processing payment'}
        </p>
        {active && (
          <p className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">€42.00</p>
        )}
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          {active ? 'Your order has been confirmed.' : 'Please wait…'}
        </p>
      </div>

      {successProp === undefined && (
        <button
          onClick={() => setSuccess((v) => !v)}
          className="rounded-lg bg-neutral-900 px-5 py-2 text-sm font-medium text-white hover:bg-neutral-700 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100"
        >
          {success ? 'Reset' : 'Confirm payment'}
        </button>
      )}
    </div>
  )
}
