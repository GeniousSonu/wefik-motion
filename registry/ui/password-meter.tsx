'use client'

import { useEffect, useMemo, useState } from 'react'
import { cn } from '@/lib/utils'

const styleId = 'wefik-pwd-meter-style'
const CSS = `
.wefik-pm-track { display: flex; gap: 0.25rem; }
.wefik-pm-seg { flex: 1; height: 4px; border-radius: 2px; background: #e5e7eb; overflow: hidden; }
.dark .wefik-pm-seg { background: #3f3f46; }
.wefik-pm-fill { height: 100%; border-radius: 2px; width: 0%; transition: width 0.35s cubic-bezier(0.22,1,0.36,1), background-color 0.35s; }
.wefik-pm-fill[data-on="true"] { width: 100%; }
@media (prefers-reduced-motion: reduce) { .wefik-pm-fill { transition: none; } }
`

const COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e'] as const
const LABELS = ['Weak', 'Fair', 'Good', 'Strong'] as const

function score(pw: string): 0 | 1 | 2 | 3 {
  if (!pw) return 0
  let s = 0
  if (pw.length >= 8) s++
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++
  if (/\d/.test(pw)) s++
  if (/[^A-Za-z0-9]/.test(pw)) s++
  return (Math.min(3, Math.max(0, s - 1))) as 0 | 1 | 2 | 3
}

export type PasswordMeterProps = {
  value: string
  segments?: 3 | 4
  showLabel?: boolean
  className?: string
}

export function PasswordMeter({ value, segments = 4, showLabel = true, className }: PasswordMeterProps) {
  useEffect(() => {
    if (document.getElementById(styleId)) return
    const el = document.createElement('style'); el.id = styleId; el.textContent = CSS
    document.head.appendChild(el)
  }, [])

  const strength = useMemo(() => score(value), [value])
  const filled = value ? strength + 1 : 0
  const color = value ? COLORS[strength] : '#e5e7eb'
  const label = value ? LABELS[strength] : ''

  return (
    <div className={cn('w-full', className)} data-slot="password-meter">
      <div className="wefik-pm-track" role="meter" aria-valuenow={filled} aria-valuemin={0} aria-valuemax={segments} aria-label="Password strength">
        {Array.from({ length: segments }, (_, i) => (
          <div key={i} className="wefik-pm-seg">
            <div className="wefik-pm-fill" data-on={i < filled ? 'true' : undefined} style={{ backgroundColor: i < filled ? color : undefined }} />
          </div>
        ))}
      </div>
      {showLabel && label && (
        <p className="mt-1 text-xs font-medium" style={{ color }} aria-live="polite" aria-atomic="true">{label}</p>
      )}
    </div>
  )
}

/** Convenience wrapper: password input + meter */
export function PasswordInputWithMeter({
  className: wrapClassName,
  segments,
  showLabel,
  ...rest
}: Omit<React.ComponentProps<'input'>, 'type' | 'className'> & {
  className?: string
  segments?: 3 | 4
  showLabel?: boolean
}) {
  const [value, setValue] = useState((rest.defaultValue as string) ?? '')
  const [show, setShow] = useState(false)

  return (
    <div className={cn('w-full space-y-2', wrapClassName)}>
      <div className="relative">
        <input
          {...rest}
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => { setValue(e.target.value); rest.onChange?.(e) }}
          className="w-full rounded-lg border border-neutral-300 py-2.5 pl-3 pr-10 text-sm dark:border-neutral-700"
        />
        <button
          type="button"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-600 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
          aria-label={show ? 'Hide password' : 'Show password'}
          onClick={() => setShow((v) => !v)}>

          {show ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          )}
        </button>
      </div>
      <PasswordMeter value={value} segments={segments} showLabel={showLabel} />
    </div>
  )
}
