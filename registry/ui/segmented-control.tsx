'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

const styleId = 'wefik-seg-style'
const CSS = `
.wefik-seg { display: inline-flex; padding: 0.25rem; border-radius: 0.625rem; background: #f5f5f5; position: relative; gap: 0; }
.dark .wefik-seg { background: #1f1f1f; }
.wefik-seg-thumb {
  position: absolute; top: 0.25rem; height: calc(100% - 0.5rem); border-radius: 0.4rem;
  background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,0.12);
  transition: left 0.2s cubic-bezier(0.22,1,0.36,1), width 0.2s cubic-bezier(0.22,1,0.36,1);
  pointer-events: none;
}
.dark .wefik-seg-thumb { background: #2a2a2a; box-shadow: 0 1px 3px rgba(0,0,0,0.5); }
.wefik-seg-btn {
  position: relative; z-index: 1; padding: 0.3125rem 0.875rem; border: none; background: none;
  font-size: 0.875rem; font-weight: 500; color: #525252; border-radius: 0.4rem; cursor: pointer;
  transition: color 0.15s; white-space: nowrap;
}
.dark .wefik-seg-btn { color: #a3a3a3; }
.wefik-seg-btn[aria-checked="true"] { color: #111; }
.dark .wefik-seg-btn[aria-checked="true"] { color: #f5f5f5; }
.wefik-seg-btn:disabled { opacity: 0.4; cursor: not-allowed; }
@media (prefers-reduced-motion: reduce) { .wefik-seg-thumb, .wefik-seg-btn { transition: none; } }
`

export interface Segment<T extends string = string> {
  value: T
  label: React.ReactNode
  disabled?: boolean
}

export type SegmentedControlProps<T extends string = string> = {
  segments: Segment<T>[]
  value?: T
  defaultValue?: T
  onChange?: (value: T) => void
  name?: string
  disabled?: boolean
  className?: string
}

export function SegmentedControl<T extends string = string>({
  segments,
  value,
  defaultValue,
  onChange,
  name,
  disabled = false,
  className,
}: SegmentedControlProps<T>) {
  const [internal, setInternal] = useState<T>(defaultValue ?? segments[0]?.value)
  const active = value ?? internal
  const containerRef = useRef<HTMLDivElement>(null)
  const [thumb, setThumb] = useState<{ left: number; width: number } | null>(null)

  useEffect(() => {
    if (document.getElementById(styleId)) return
    const el = document.createElement('style'); el.id = styleId; el.textContent = CSS
    document.head.appendChild(el)
  }, [])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const idx = segments.findIndex((s) => s.value === active)
    const btn = container.querySelectorAll<HTMLButtonElement>('.wefik-seg-btn')[idx]
    if (!btn) return
    const cRect = container.getBoundingClientRect()
    const bRect = btn.getBoundingClientRect()
    setThumb({ left: bRect.left - cRect.left - 4, width: bRect.width })
  }, [active, segments])

  const select = (v: T) => {
    setInternal(v)
    onChange?.(v)
  }

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const enabledIdxs = segments.map((s, i) => (!disabled && !s.disabled ? i : -1)).filter((i) => i >= 0)
    const pos = enabledIdxs.indexOf(idx)
    if (pos < 0) return
    let next = -1
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); next = enabledIdxs[(pos + 1) % enabledIdxs.length] }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); next = enabledIdxs[(pos - 1 + enabledIdxs.length) % enabledIdxs.length] }
    else if (e.key === 'Home') { e.preventDefault(); next = enabledIdxs[0] }
    else if (e.key === 'End') { e.preventDefault(); next = enabledIdxs[enabledIdxs.length - 1] }
    if (next >= 0) {
      select(segments[next].value)
      containerRef.current?.querySelectorAll<HTMLButtonElement>('.wefik-seg-btn')[next]?.focus()
    }
  }

  return (
    <div ref={containerRef} className={cn('wefik-seg', className)} role="radiogroup" data-slot="segmented-control">
      {thumb && <div className="wefik-seg-thumb" style={{ left: thumb.left, width: thumb.width }} aria-hidden="true" />}
      {segments.map((seg, idx) => {
        const isActive = active === seg.value
        return (
          <button
            key={seg.value}
            type="button"
            role="radio"
            aria-checked={isActive}
            tabIndex={isActive ? 0 : -1}
            className="wefik-seg-btn"
            disabled={disabled || seg.disabled}
            onClick={() => select(seg.value)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
          >
            {seg.label}
          </button>
        )
      })}
      {/* Hidden radios for form participation */}
      {name && segments.map((seg) => (
        <input key={seg.value} type="radio" name={name} value={seg.value} checked={active === seg.value} onChange={() => select(seg.value)} className="sr-only" tabIndex={-1} />
      ))}
    </div>
  )
}
