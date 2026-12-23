'use client'

import React, { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

const styleId = 'wefik-otp-style'
const CSS = `
.wefik-otp { display: flex; align-items: center; gap: 0.5rem; }
.wefik-otp-sep { color: #a3a3a3; font-weight: 300; }
.wefik-otp input {
  width: 2.75rem; height: 3rem; text-align: center; font-size: 1.25rem; font-weight: 600;
  border: 1.5px solid #d4d4d8; border-radius: 0.5rem; background: transparent; color: inherit;
  outline: none; transition: border-color 0.15s, box-shadow 0.15s; caret-color: transparent;
}
@media (max-width: 380px) {
  .wefik-otp { gap: 0.3rem; }
  .wefik-otp input { width: 2.25rem; height: 2.5rem; font-size: 1rem; }
}
.dark .wefik-otp input { border-color: #3f3f46; }
.wefik-otp input:focus { border-color: #111; box-shadow: 0 0 0 2px rgba(0,0,0,0.1); }
.dark .wefik-otp input:focus { border-color: #f5f5f5; box-shadow: 0 0 0 2px rgba(255,255,255,0.1); }
.wefik-otp input[data-filled="true"] { border-color: #111; }
.dark .wefik-otp input[data-filled="true"] { border-color: #f5f5f5; }
.wefik-otp[aria-invalid="true"] input { border-color: #ef4444; }
@media (prefers-reduced-motion: reduce) { .wefik-otp input { transition: none; } }
`

export type OtpInputProps = {
  length?: number
  separator?: boolean
  value?: string
  onChange?: (value: string) => void
  onComplete?: (value: string) => void
  disabled?: boolean
  autoFocus?: boolean
  inputMode?: 'numeric' | 'text'
  invalid?: boolean
  className?: string
}

export function OtpInput({
  length = 6,
  separator = true,
  value = '',
  onChange,
  onComplete,
  disabled = false,
  autoFocus = false,
  inputMode = 'numeric',
  invalid = false,
  className,
}: OtpInputProps) {
  const refs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    if (document.getElementById(styleId)) return
    const el = document.createElement('style'); el.id = styleId; el.textContent = CSS
    document.head.appendChild(el)
  }, [])

  useEffect(() => {
    if (autoFocus) refs.current[0]?.focus()
  }, [autoFocus])

  const handleKeyDown = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      e.preventDefault()
      const next = value.slice(0, i) + value.slice(i + 1)
      onChange?.(next)
      if (i > 0) refs.current[i - 1]?.focus()
    } else if (e.key === 'ArrowLeft' && i > 0) {
      e.preventDefault()
      refs.current[i - 1]?.focus()
    } else if (e.key === 'ArrowRight' && i < length - 1) {
      e.preventDefault()
      refs.current[i + 1]?.focus()
    }
  }

  const handleInput = (i: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, inputMode === 'numeric' ? '' : undefined as unknown as string)
    const chars = raw.slice(-raw.length)
    if (!chars) return
    // Allow paste of full code
    if (chars.length > 1) {
      const pasted = chars.slice(0, length)
      onChange?.(pasted)
      const nextFocus = Math.min(pasted.length, length - 1)
      refs.current[nextFocus]?.focus()
      if (pasted.length === length) onComplete?.(pasted)
      return
    }
    const next = value.slice(0, i) + chars[0] + value.slice(i + 1)
    onChange?.(next)
    if (i < length - 1) refs.current[i + 1]?.focus()
    if (next.length === length) onComplete?.(next)
  }

  return (
    <div
      className={cn('wefik-otp', className)}
      role="group"
      aria-label="One-time code"
      data-invalid={invalid || undefined}
      data-slot="otp-input"
    >
      {Array.from({ length }, (_, i) => (
        <React.Fragment key={i}>
          {separator && i === Math.floor(length / 2) && (
            <span className="wefik-otp-sep" aria-hidden="true">|</span>
          )}
          <input
            ref={(el) => { refs.current[i] = el }}
            type="text"
            inputMode={inputMode}
            maxLength={length}
            value={value[i] ?? ''}
            data-filled={(value[i] ?? '') !== '' ? 'true' : undefined}
            disabled={disabled}
            aria-label={`Digit ${i + 1}`}
            onChange={(e) => handleInput(i, e)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            onFocus={(e) => e.target.select()}
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
          />
        </React.Fragment>
      ))}
    </div>
  )
}
