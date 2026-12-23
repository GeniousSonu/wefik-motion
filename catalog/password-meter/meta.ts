import type { ComponentMeta } from '../types'

export const passwordMeter: ComponentMeta = {
  name: 'password-meter',
  title: 'Password Meter',
  description: 'A segmented strength meter that evaluates length, case mix, digits, and symbols, with an optional convenience wrapper that pairs the meter with a show/hide toggle.',
  category: 'inputs',
  addedIn: '0.4.0',
  tags: ['password', 'strength', 'meter', 'form', 'security', 'input'],
  about: {
    use: 'Place directly below a password input, or use `PasswordInputWithMeter` to get the input + meter + show/hide toggle in one component. The heuristic is intentionally lightweight ; four scored criteria ; not a library like zxcvbn, which is better for high-security contexts.',
    how: 'The score function checks four criteria (length ≥ 8, mixed case, digit, symbol) and maps the count to 0–3. Each filled segment widens its inner div from 0 to 100% with a CSS transition. `role="meter"` with `aria-valuenow/min/max` provides screen-reader context. `aria-live="polite"` on the label announces strength changes.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/password-meter.tsx', type: 'registry:ui' }],
  props: [
    { name: 'value', type: 'string', description: 'The password string to evaluate.' },
    { name: 'segments', type: '3 | 4', default: '4', description: 'Number of meter segments.' },
    { name: 'showLabel', type: 'boolean', default: 'true', description: 'Show the textual strength label.' },
  ],
  controls: [
    { type: 'select', prop: 'segments', label: 'Segments', options: ['3', '4'], default: '4' },
    { type: 'boolean', prop: 'showLabel', label: 'Show label', default: true },
  ],
  usage: `'use client'
import { useState } from 'react'
import { PasswordMeter } from '@/components/ui/password-meter'

export function Example() {
  const [pw, setPw] = useState('')
  return (
    <div className="space-y-2">
      <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} />
      <PasswordMeter value={pw} />
    </div>
  )
}`,
  related: ['float-label-input', 'otp-input'],
}
