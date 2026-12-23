import type { ComponentMeta } from '../types'

export const otpInput: ComponentMeta = {
  name: 'otp-input',
  title: 'OTP Input',
  description: 'A one-time-code input with individual digit boxes, keyboard navigation, and paste support.',
  category: 'inputs',
  addedIn: '0.4.0',
  tags: ['otp', 'one-time code', 'verification', 'pin', 'mfa', 'auth', 'input'],
  about: {
    use: 'For codes sent by text message or shown by an authenticator app. Ask for a code only when it protects something, and always offer a way to have it sent again. For longer codes with letters set the length and switch the keyboard to text.',
    how: 'Each box is an input that holds one character. Typing moves on, Backspace moves back, arrow keys walk between boxes, and pasting fills them all at once. The first box tells the browser that it expects a one-time code, so phones can offer the one from the message. onComplete is called when the last box is filled.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/otp-input.tsx', type: 'registry:ui' }],
  props: [
    { name: 'length', type: 'number', default: '6', description: 'Number of digits.' },
    { name: 'value', type: 'string', description: 'Controlled value.' },
    { name: 'onChange', type: '(value: string) => void', description: 'Called on every keystroke.' },
    { name: 'onComplete', type: '(value: string) => void', description: 'Called when all digits are filled.' },
    { name: 'separator', type: 'boolean', default: 'true', description: 'Show a dash between the two halves.' },
    { name: 'disabled', type: 'boolean', description: 'Turns the field off.' },
    { name: 'autoFocus', type: 'boolean', description: 'Puts the cursor in the first box when it appears.' },
    { name: 'inputMode', type: "'numeric' | 'text'", description: 'Which keyboard phones show. Text also accepts letters.' },
    { name: 'invalid', type: 'boolean', default: 'false', description: 'Mark the whole group as invalid (red borders).' },
  ],
  controls: [
    { type: 'range', prop: 'length', label: 'Length', min: 4, max: 8, step: 1, default: 6 },
    { type: 'boolean', prop: 'separator', label: 'Separator', default: true },
    { type: 'boolean', prop: 'invalid', label: 'Invalid', default: false },
  ],
  usage: `'use client'
import { useState } from 'react'
import { OtpInput } from '@/components/ui/otp-input'

export function Example() {
  const [code, setCode] = useState('')
  return (
    <OtpInput
      value={code}
      onChange={setCode}
      onComplete={(v) => console.log('Code:', v)}
    />
  )
}`,
  related: ['float-label-input', 'password-meter'],
}
