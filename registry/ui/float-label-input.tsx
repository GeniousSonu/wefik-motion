'use client'

import { useEffect, useId } from 'react'
import { cn } from '@/lib/utils'

const styleId = 'wefik-float-label-style'
const CSS = `
.wefik-fl { position: relative; display: inline-flex; flex-direction: column; }
.wefik-fl input, .wefik-fl textarea {
  border: 1.5px solid #d4d4d8; border-radius: 0.5rem; padding: 1.25rem 0.875rem 0.375rem;
  font-size: 0.9375rem; line-height: 1.5; color: inherit; background: transparent;
  outline: none; width: 100%; transition: border-color 0.2s;
}
.dark .wefik-fl input, .dark .wefik-fl textarea { border-color: #3f3f46; }
.wefik-fl input:focus, .wefik-fl textarea:focus { border-color: #111; }
.dark .wefik-fl input:focus, .dark .wefik-fl textarea:focus { border-color: #f5f5f5; }
.wefik-fl input[aria-invalid="true"], .wefik-fl textarea[aria-invalid="true"] { border-color: #ef4444; }
.wefik-fl label {
  position: absolute; left: 0.875rem; top: 50%; transform: translateY(-50%);
  font-size: 0.9375rem; color: #737373; pointer-events: none;
  transition: transform 0.18s, font-size 0.18s, color 0.18s;
  transform-origin: left top;
}
.wefik-fl textarea ~ label { top: 1.125rem; transform: none; }
.wefik-fl input:focus ~ label, .wefik-fl input:not(:placeholder-shown) ~ label,
.wefik-fl textarea:focus ~ label, .wefik-fl textarea:not(:placeholder-shown) ~ label {
  transform: translateY(-1.1rem) scale(0.78);
  font-size: 0.9375rem; color: #737373;
}
.dark .wefik-fl label { color: #a1a1aa; }
.wefik-fl input:focus ~ label, .wefik-fl textarea:focus ~ label { color: #111; }
.dark .wefik-fl input:focus ~ label, .dark .wefik-fl textarea:focus ~ label { color: #f5f5f5; }
.wefik-fl-err { font-size: 0.75rem; color: #ef4444; margin-top: 0.25rem; }
@media (prefers-reduced-motion: reduce) { .wefik-fl label, .wefik-fl input, .wefik-fl textarea { transition: none; } }
`

export type FloatLabelInputProps = Omit<React.ComponentProps<'input'>, 'placeholder'> & {
  label: string
  error?: string
  multiline?: false
}
export type FloatLabelTextareaProps = Omit<React.ComponentProps<'textarea'>, 'placeholder'> & {
  label: string
  error?: string
  multiline: true
  rows?: number
}

type Props = FloatLabelInputProps | FloatLabelTextareaProps

export function FloatLabelInput({ label, error, ...rest }: Props) {
  const uid = useId()

  useEffect(() => {
    if (document.getElementById(styleId)) return
    const el = document.createElement('style'); el.id = styleId; el.textContent = CSS
    document.head.appendChild(el)
  }, [])

  const isMulti = 'multiline' in rest && rest.multiline
  const { multiline: _m, ...inputProps } = rest as FloatLabelTextareaProps

  return (
    <div className="wefik-fl w-full" data-slot="float-label-input">
      {isMulti ? (
        <textarea
          {...(inputProps as React.ComponentProps<'textarea'>)}
          id={uid}
          placeholder=" "
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? `${uid}-err` : undefined}
          className={cn('resize-none', (inputProps as React.ComponentProps<'textarea'>).className)}
          rows={(inputProps as FloatLabelTextareaProps).rows ?? 4}
        />
      ) : (
        <input
          {...(inputProps as React.ComponentProps<'input'>)}
          id={uid}
          placeholder=" "
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? `${uid}-err` : undefined}
        />
      )}
      <label htmlFor={uid}>{label}</label>
      {error && <span id={`${uid}-err`} className="wefik-fl-err" role="alert">{error}</span>}
    </div>
  )
}
