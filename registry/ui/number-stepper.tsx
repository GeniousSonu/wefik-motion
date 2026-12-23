'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { RollingNumber } from '@/components/ui/rolling-number'

const styleId = 'wefik-nstepper-style'
const CSS = `
.wefik-nst { display: inline-flex; align-items: stretch; border: 1.5px solid #d4d4d8; border-radius: 0.5rem; overflow: hidden; height: 2.5rem; }
.dark .wefik-nst { border-color: #3f3f46; }
.wefik-nst-btn { display: flex; align-items: center; justify-content: center; width: 2.5rem; background: none; border: none; cursor: pointer; color: #737373; font-size: 1.25rem; line-height: 1; transition: background 0.15s, color 0.15s; user-select: none; }
.wefik-nst-btn:hover:not(:disabled) { background: #f5f5f5; color: #111; }
.dark .wefik-nst-btn:hover:not(:disabled) { background: #1a1a1a; color: #f5f5f5; }
.wefik-nst-btn:disabled { opacity: 0.35; cursor: not-allowed; }
.wefik-nst-display { flex: 1; min-width: 3rem; border-left: 1.5px solid #d4d4d8; border-right: 1.5px solid #d4d4d8; display: flex; align-items: center; justify-content: center; font-size: 0.9375rem; font-weight: 500; outline: none; cursor: default; }
.dark .wefik-nst-display { border-color: #3f3f46; }
.wefik-nst-display:focus-visible { background: #fafafa; }
.dark .wefik-nst-display:focus-visible { background: #111; }
@media (prefers-reduced-motion: reduce) { .wefik-nst-btn { transition: none; } }
`

export type NumberStepperProps = {
  value?: number
  defaultValue?: number
  onChange?: (value: number) => void
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  name?: string
  label?: string
  className?: string
}

export function NumberStepper({
  value,
  defaultValue = 0,
  onChange,
  min,
  max,
  step = 1,
  disabled = false,
  name,
  label,
  className,
}: NumberStepperProps) {
  const [internal, setInternal] = useState(defaultValue)
  const current = value ?? internal
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const currentRef = useRef(current)
  useEffect(() => {
    currentRef.current = current
  })

  useEffect(() => {
    if (document.getElementById(styleId)) return
    const el = document.createElement('style'); el.id = styleId; el.textContent = CSS
    document.head.appendChild(el)
  }, [])

  const set = (next: number) => {
    const clamped = min !== undefined && next < min ? min : max !== undefined && next > max ? max : next
    setInternal(clamped)
    onChange?.(clamped)
  }

  const startRepeat = (delta: number) => {
    set(currentRef.current + delta)
    intervalRef.current = setInterval(() => set(currentRef.current + delta), 120)
  }

  const stopRepeat = () => {
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowUp') { e.preventDefault(); set(current + step) }
    else if (e.key === 'ArrowDown') { e.preventDefault(); set(current - step) }
    else if (e.key === 'Home' && min !== undefined) { e.preventDefault(); set(min) }
    else if (e.key === 'End' && max !== undefined) { e.preventDefault(); set(max) }
  }

  return (
    <div
      className={cn('wefik-nst', className)}
      data-slot="number-stepper"
      role="spinbutton"
      aria-label={label}
      aria-valuenow={current}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : 0}
      onKeyDown={handleKeyDown}
    >
      {/* Hidden native input for form participation */}
      {name && <input type="hidden" name={name} value={current} />}
      <button
        type="button"
        className="wefik-nst-btn"
        aria-label="Decrease"
        tabIndex={-1}
        disabled={disabled || (min !== undefined && current <= min)}
        onPointerDown={() => startRepeat(-step)}
        onPointerUp={stopRepeat}
        onPointerLeave={stopRepeat}
      >−</button>
      <div className="wefik-nst-display" aria-hidden="true">
        <RollingNumber value={current} />
      </div>
      <button
        type="button"
        className="wefik-nst-btn"
        aria-label="Increase"
        tabIndex={-1}
        disabled={disabled || (max !== undefined && current >= max)}
        onPointerDown={() => startRepeat(step)}
        onPointerUp={stopRepeat}
        onPointerLeave={stopRepeat}
      >+</button>
    </div>
  )
}
