'use client'

import { useId, useState } from 'react'
import { cn } from '@/lib/utils'

const CSS = `
.wefik-dns-track {
  display: inline-flex; align-items: center; position: relative; cursor: pointer;
  width: 3.5rem; height: 1.875rem; border-radius: 9999px;
  background: #bfdbfe; border: 1.5px solid #93c5fd;
  transition: background-color 0.4s, border-color 0.4s;
}
.wefik-dns-track[data-checked="true"] {
  background: #1e1b4b; border-color: #3730a3;
}
.wefik-dns-hidden { position: absolute; opacity: 0; width: 0; height: 0; }
.wefik-dns-hidden:focus-visible ~ .wefik-dns-thumb-wrap { outline: 2px solid #3b82f6; outline-offset: 3px; border-radius: 9999px; }
.wefik-dns-thumb-wrap {
  pointer-events: none; position: absolute; left: 3px;
  width: calc(100% - 6px); height: 100%;
  transition: none;
}
.wefik-dns-thumb {
  position: absolute; top: 50%; transform: translateY(-50%) translateX(0);
  width: 1.375rem; height: 1.375rem; border-radius: 50%;
  background: #fef08a; border: 1.5px solid #fde047;
  box-shadow: 0 1px 4px rgb(0 0 0 / 0.15), inset 0 1px 0 rgb(255 255 255 / 0.4);
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), background-color 0.4s, border-color 0.4s, box-shadow 0.4s;
  display: flex; align-items: center; justify-content: center;
}
.wefik-dns-track[data-checked="true"] .wefik-dns-thumb {
  transform: translateY(-50%) translateX(calc(3.5rem - 1.375rem - 6px));
  background: #dde8ff; border-color: #93aeff;
  box-shadow: 0 1px 6px rgb(0 0 0 / 0.5), inset 0 1px 0 rgb(255 255 255 / 0.1);
}
.wefik-dns-icon-sun, .wefik-dns-icon-moon {
  position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
  transition: opacity 0.25s;
}
.wefik-dns-icon-moon { opacity: 0; }
.wefik-dns-track[data-checked="true"] .wefik-dns-icon-sun { opacity: 0; }
.wefik-dns-track[data-checked="true"] .wefik-dns-icon-moon { opacity: 1; }
/* Stars */
.wefik-dns-star {
  position: absolute; border-radius: 50%; background: #e0e7ff;
  opacity: 0; transition: opacity 0.4s;
}
.wefik-dns-track[data-checked="true"] .wefik-dns-star { opacity: 1; }
/* Sun rays */
.wefik-dns-ray {
  position: absolute; left: 50%; top: 50%; width: 2px; height: 4px;
  background: #fde047; border-radius: 1px; transform-origin: 50% 100%;
  transition: opacity 0.3s;
}
.wefik-dns-track[data-checked="true"] .wefik-dns-ray { opacity: 0; }
.wefik-dns-track:has(input:disabled) { opacity: 0.45; cursor: not-allowed; }
@media (prefers-reduced-motion: reduce) {
  .wefik-dns-thumb, .wefik-dns-track, .wefik-dns-icon-sun, .wefik-dns-icon-moon,
  .wefik-dns-star, .wefik-dns-ray { transition: none; }
}
`

const RAY_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315]

export type DayNightSwitchProps = Omit<React.ComponentProps<'input'>, 'type' | 'role'> & {
  /** Label for screen readers. Defaults to "Switch between day and night". */
  label?: string
  /** Classes on the outer track element. */
  trackClassName?: string
}

export function DayNightSwitch({ label = 'Switch between day and night', trackClassName, className, id: idProp, checked, defaultChecked, onChange, disabled, ...props }: DayNightSwitchProps) {
  const uid = useId()
  const id = idProp ?? uid
  // Track internal state for uncontrolled use; controlled takes priority
  const [internalChecked, setInternalChecked] = useState(defaultChecked ?? false)
  const isChecked = checked ?? internalChecked

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (checked === undefined) setInternalChecked(e.target.checked)
    onChange?.(e)
  }

  return (
    <>
      <style href="wefik-day-night-switch" precedence="default">{CSS}</style>
      <span
        className={cn('wefik-dns-track', trackClassName)}
        data-checked={isChecked.toString()}
        data-slot="day-night-switch"
      >
        <input
          {...props}
          type="checkbox"
          role="switch"
          id={id}
          checked={isChecked}
          disabled={disabled}
          onChange={handleChange}
          className={cn('wefik-dns-hidden', className)}
          aria-label={label}
        />
        <span className="wefik-dns-thumb-wrap">
          <span className="wefik-dns-thumb">
            {/* Sun rays */}
            {RAY_ANGLES.map((angle, i) => (
              <span
                key={i}
                className="wefik-dns-ray"
                style={{ transform: `translateX(-50%) rotate(${angle}deg) translateY(-9px)` }}
              />
            ))}
            <span className="wefik-dns-icon-sun" aria-hidden="true">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ca8a04" strokeWidth="2.5" strokeLinecap="round">
                <circle cx="12" cy="12" r="4" />
              </svg>
            </span>
            <span className="wefik-dns-icon-moon" aria-hidden="true">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#93aeff" strokeWidth="2.5" strokeLinecap="round">
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z" />
              </svg>
            </span>
          </span>
        </span>
        {/* Stars in the night sky */}
        <span className="wefik-dns-star" style={{ width: 3, height: 3, top: '28%', left: '18%' }} aria-hidden="true" />
        <span className="wefik-dns-star" style={{ width: 2, height: 2, top: '55%', left: '28%' }} aria-hidden="true" />
        <span className="wefik-dns-star" style={{ width: 2.5, height: 2.5, top: '38%', left: '36%' }} aria-hidden="true" />
      </span>
    </>
  )
}
