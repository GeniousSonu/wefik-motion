'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

const styleId = 'wefik-etarea-style'
const CSS = `
.wefik-eta { display: grid; }
.wefik-eta::after, .wefik-eta textarea {
  font: inherit; font-size: 0.9375rem; line-height: 1.6; padding: 0.625rem 0.875rem;
  border: 1.5px solid #d4d4d8; border-radius: 0.5rem; resize: none; overflow: hidden;
  word-break: break-word; white-space: pre-wrap;
}
.dark .wefik-eta::after, .dark .wefik-eta textarea { border-color: #3f3f46; }
.wefik-eta::after { content: attr(data-value) " "; visibility: hidden; grid-area: 1/1; pointer-events: none; }
.wefik-eta textarea {
  grid-area: 1/1; outline: none; background: transparent; color: inherit; transition: border-color 0.15s;
  min-height: var(--eta-min, 2.75rem); max-height: var(--eta-max, 20rem);
}
.wefik-eta textarea:focus { border-color: #111; }
.dark .wefik-eta textarea:focus { border-color: #f5f5f5; }
@media (prefers-reduced-motion: reduce) { .wefik-eta textarea { transition: none; } }
`

export type ExpandingTextareaProps = React.ComponentProps<'textarea'> & {
  minRows?: number
  maxRows?: number
}

export function ExpandingTextarea({ minRows = 2, maxRows = 10, className, ...rest }: ExpandingTextareaProps) {
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (document.getElementById(styleId)) return
    const el = document.createElement('style'); el.id = styleId; el.textContent = CSS
    document.head.appendChild(el)
  }, [])

  // Sync data-value whenever textarea value changes — the CSS trick uses it
  const sync = (el: HTMLTextAreaElement) => {
    if (wrapRef.current) wrapRef.current.dataset.value = el.value
  }

  const lineHeight = 1.6 * 15 // px: 1.6em * 15px font
  const padding = 2 * 10 // top + bottom padding in px
  const minH = minRows * lineHeight + padding
  const maxH = maxRows * lineHeight + padding

  return (
    <div
      ref={wrapRef}
      className="wefik-eta w-full"
      data-value={typeof rest.value === 'string' ? rest.value : typeof rest.defaultValue === 'string' ? rest.defaultValue : ''}
      style={{ '--eta-min': `${minH}px`, '--eta-max': `${maxH}px` } as React.CSSProperties}
      data-slot="expanding-textarea"
    >
      <textarea
        {...rest}
        className={cn(className)}
        onInput={(e) => { sync(e.currentTarget); (rest.onInput as React.FormEventHandler<HTMLTextAreaElement>)?.(e) }}
        onChange={(e) => { sync(e.currentTarget); rest.onChange?.(e) }}
      />
    </div>
  )
}
