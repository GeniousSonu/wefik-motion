'use client'

import { PasswordInputWithMeter } from '@/components/ui/password-meter'

type Props = { segments?: 3 | 4; showLabel?: boolean }

export default function PasswordMeterDemo({ segments = 4, showLabel = true }: Props) {
  return (
    <div className="w-full max-w-sm p-6">
      <label className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-200">
        New password
      </label>
      <PasswordInputWithMeter placeholder="Enter a strong password" segments={segments} showLabel={showLabel} />
      <p className="mt-2 text-xs text-neutral-600 dark:text-neutral-400">
        Use 8+ chars, mixed case, a number, and a symbol for maximum strength.
      </p>
    </div>
  )
}
