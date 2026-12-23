'use client'

import { useEffect, useId, useRef } from 'react'
import { cn } from '@/lib/utils'

const CSS = `
.wefik-tick-wrap { position: relative; display: inline-flex; align-items: center; gap: 0.5em; cursor: pointer; user-select: none; min-height: 24px; }
.wefik-tick-wrap:has(input:disabled) { opacity: 0.45; cursor: not-allowed; }
.wefik-tick-box {
  width: 1.125rem; height: 1.125rem; flex: none;
  border-radius: 0.3rem; border: 1.5px solid #a3a3a3;
  background: #fff; position: relative; overflow: visible;
  transition: border-color 0.15s, background-color 0.15s, box-shadow 0.15s;
}
.dark .wefik-tick-box { background: #262626; border-color: #525252; }
.wefik-tick-wrap:has(input:checked) .wefik-tick-box,
.wefik-tick-wrap:has(input[data-indeterminate="true"]) .wefik-tick-box {
  background: #171717; border-color: #171717;
}
.dark .wefik-tick-wrap:has(input:checked) .wefik-tick-box,
.dark .wefik-tick-wrap:has(input[data-indeterminate="true"]) .wefik-tick-box {
  background: #f5f5f5; border-color: #f5f5f5;
}
.wefik-tick-wrap:has(input:focus-visible) .wefik-tick-box {
  outline: 2px solid #171717; outline-offset: 2px;
}
.dark .wefik-tick-wrap:has(input:focus-visible) .wefik-tick-box {
  outline-color: #f5f5f5;
}
.wefik-tick-svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.wefik-tick-mark { stroke: #fff; stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; fill: none;
  stroke-dasharray: 16; stroke-dashoffset: 16;
  transition: stroke-dashoffset 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}
.dark .wefik-tick-mark { stroke: #171717; }
.wefik-tick-wrap:has(input:checked) .wefik-tick-mark { stroke-dashoffset: 0; }
.wefik-tick-dash { stroke: #fff; stroke-width: 2.5; stroke-linecap: round; fill: none;
  stroke-dasharray: 8; stroke-dashoffset: 8;
  transition: stroke-dashoffset 0.18s cubic-bezier(0.22, 1, 0.36, 1);
}
.dark .wefik-tick-dash { stroke: #171717; }
.wefik-tick-wrap:has(input[data-indeterminate="true"]) .wefik-tick-dash { stroke-dashoffset: 0; }
.wefik-tick-hidden {
  position: absolute; opacity: 0; width: 1.125rem; height: 1.125rem; margin: 0;
  cursor: inherit; z-index: 1;
}
@media (prefers-reduced-motion: reduce) {
  .wefik-tick-mark, .wefik-tick-dash { transition: none; }
}
`

export type TickCheckboxProps = Omit<React.ComponentProps<'input'>, 'type'> & {
  /** The label shown beside the checkbox. */
  label?: React.ReactNode
  /** Shows a dash instead of a tick, for a parent of which only some children are ticked. */
  indeterminate?: boolean
  /** Classes on the outer wrapper. */
  wrapperClassName?: string
}

export function TickCheckbox({ label, indeterminate = false, wrapperClassName, className, id: idProp, ref, children, ...props }: TickCheckboxProps) {
  const uid = useId()
  const id = idProp ?? uid
  const input = useRef<HTMLInputElement>(null)

  // Only script can set this, and it is what makes a screen reader say "partly checked".
  useEffect(() => {
    if (input.current) input.current.indeterminate = indeterminate
  }, [indeterminate, props.checked])

  return (
    <>
      <style href="wefik-tick-checkbox" precedence="default">{CSS}</style>
      <label className={cn('wefik-tick-wrap', wrapperClassName)}>
        <input
          {...props}
          ref={(element) => {
            input.current = element
            if (typeof ref === 'function') return ref(element)
            if (ref) ref.current = element
          }}
          type="checkbox"
          id={id}
          data-indeterminate={indeterminate ? 'true' : undefined}
          data-slot="tick-checkbox"
          className={cn('wefik-tick-hidden', className)}
        />
        <span className="wefik-tick-box" aria-hidden="true">
          <svg className="wefik-tick-svg" viewBox="0 0 18 18">
            {/* tick path */}
            <polyline className="wefik-tick-mark" points="3.5,9 7.5,13 14.5,5" />
            {/* indeterminate dash */}
            <line className="wefik-tick-dash" x1="4.5" y1="9" x2="13.5" y2="9" />
          </svg>
        </span>
        {(label ?? children) && <span className="text-sm leading-none text-neutral-900 dark:text-neutral-100">{label ?? children}</span>}
      </label>
    </>
  )
}
