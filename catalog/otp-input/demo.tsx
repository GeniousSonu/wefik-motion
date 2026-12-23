'use client'

import { useState } from 'react'
import { OtpInput, type OtpInputProps } from '@/components/ui/otp-input'

type Props = Pick<OtpInputProps, 'length' | 'separator' | 'invalid'>

export default function OtpInputDemo({ length = 6, separator = true, invalid = false }: Props) {
  const [code, setCode] = useState('')
  const [done, setDone] = useState(false)

  return (
    <div className="flex flex-col items-center gap-6 p-8">
      <OtpInput
        length={length}
        separator={separator}
        invalid={invalid}
        value={code}
        onChange={(v) => { setCode(v); setDone(false) }}
        onComplete={() => setDone(true)}
        autoFocus
      />
      {done && (
        <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
          Code accepted: {code}
        </p>
      )}
      {!done && code.length > 0 && (
        <p className="text-sm text-neutral-600 dark:text-neutral-400">{code.length} / {length} entered</p>
      )}
    </div>
  )
}
