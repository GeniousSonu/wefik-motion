'use client'

import { useState } from 'react'
import { FloatLabelInput } from '@/components/ui/float-label-input'

export default function FloatLabelInputDemo() {
  const [email, setEmail] = useState('')
  const error = email && !email.includes('@') ? 'Enter a valid email address' : undefined

  return (
    <div className="flex w-full max-w-sm flex-col gap-4 p-6">
      <FloatLabelInput
        label="Email address"
        type="email"
        value={email}
        onChange={(e) => setEmail((e.target as HTMLInputElement).value)}
        error={error}
      />
      <FloatLabelInput label="Full name" type="text" />
      <FloatLabelInput label="Your message" multiline rows={4} />
    </div>
  )
}
