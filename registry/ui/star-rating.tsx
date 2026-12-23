'use client'

import { useId, useState } from 'react'
import { cn } from '@/lib/utils'

const CSS = `
.wefik-stars-group { display: inline-flex; align-items: center; gap: 0.15em; }
.wefik-stars-group[data-size="sm"] { font-size: 1.125rem; }
.wefik-stars-group[data-size="md"] { font-size: 1.5rem; }
.wefik-stars-group[data-size="lg"] { font-size: 2rem; }
.wefik-star-label { position: relative; display: inline-flex; line-height: 1; }
.wefik-star-label input {
  position: absolute; opacity: 0; width: 0; height: 0; pointer-events: none;
}
.wefik-star-label:has(input:focus-visible) .wefik-star-svg {
  outline: 2px solid currentColor; outline-offset: 1px; border-radius: 2px;
}
.wefik-star-svg { display: block; width: 1em; height: 1em; overflow: visible; }
.wefik-star-path {
  fill: #e5e7eb; transition: fill 0.12s, transform 0.14s cubic-bezier(0.34, 1.56, 0.64, 1);
  transform-origin: 50% 50%;
}
.dark .wefik-star-path { fill: #3f3f46; }
.wefik-star-path[data-lit="true"] { fill: #fbbf24; }
.wefik-star-path[data-lit="half"] {
  fill: url(#wefik-star-half);
}
.wefik-stars-group:not([data-readonly]) .wefik-star-label:hover .wefik-star-path { transform: scale(1.18); }
@media (prefers-reduced-motion: reduce) {
  .wefik-star-path { transition: none; }
}
`

export type StarRatingProps = {
  /** Number of full stars. */
  count?: number
  /** Whether half-star steps are allowed. */
  halves?: boolean
  /** Controlled value. */
  value?: number
  /** Initial uncontrolled value. */
  defaultValue?: number
  onChange?: (value: number) => void
  /** Makes it read-only (no interaction). */
  readOnly?: boolean
  size?: 'sm' | 'md' | 'lg'
  className?: string
  /** Accessible label prefix, e.g. "Product rating". */
  label?: string
}

export function StarRating({ count = 5, halves = false, value, defaultValue = 0, onChange, readOnly = false, size = 'md', className, label = 'Rating' }: StarRatingProps) {
  const uid = useId()
  const [internal, setInternal] = useState(defaultValue)
  const [hovered, setHovered] = useState<number | null>(null)
  const current = value ?? internal

  const display = hovered ?? current

  const handleChange = (v: number) => {
    if (readOnly) return
    if (value === undefined) setInternal(v)
    onChange?.(v)
  }


  return (
    <>
      <style href="wefik-star-rating" precedence="default">{CSS}</style>
      <span
        role={readOnly ? 'img' : 'radiogroup'}
        aria-label={readOnly ? `${label}: ${current} of ${count}` : label}
        data-slot="star-rating"
        data-size={size}
        data-readonly={readOnly ? 'true' : undefined}
        className={cn('wefik-stars-group', className)}
        onMouseLeave={() => setHovered(null)}
      >
        {/* Hidden SVG defs for half-star gradient */}
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
          <defs>
            <linearGradient id="wefik-star-half" x1="0" x2="1" y1="0" y2="0">
              <stop offset="50%" stopColor="#fbbf24" />
              <stop offset="50%" stopColor="#e5e7eb" />
            </linearGradient>
          </defs>
        </svg>

        {Array.from({ length: count }, (_, starIndex) => {
          const starValue = starIndex + 1
          const halfValue = starIndex + 0.5
          const isLit = display >= starValue
          const isHalf = !isLit && halves && display >= halfValue

          const steps = halves ? [halfValue, starValue] : [starValue]

          return (
            <span key={starIndex} className="wefik-star-label">
              <svg className="wefik-star-svg" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  className="wefik-star-path"
                  data-lit={isLit ? 'true' : isHalf ? 'half' : 'false'}
                  d="M12 2l2.9 6.3L22 9.3l-5 4.9 1.2 6.8L12 17.7l-6.2 3.3L7 14.2 2 9.3l7.1-1z"
                />
              </svg>
              {/* One area to press for each step, laid over the star side by side. */}
              {!readOnly && (
                <span className="absolute inset-0 flex">
                  {steps.map((step) => (
                    <label key={step} className="grow cursor-pointer" onMouseEnter={() => setHovered(step)}>
                      <input type="radio" name={uid} value={step} checked={current === step} onChange={() => handleChange(step)} />
                      <span className="sr-only">{`${step} ${step === 1 ? 'star' : 'stars'}`}</span>
                    </label>
                  ))}
                </span>
              )}
            </span>
          )
        })}
      </span>
    </>
  )
}
